from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from pythonping import ping
import threading
import time
from datetime import datetime, timedelta
import socket
import sqlite3
import os

app = Flask(__name__, static_folder='static')
CORS(app)

# Database file
DB_FILE = 'latency_history.db'

# Store targets and their latency results
targets = {}
latency_results = {}
lock = threading.Lock()


def init_database():
    """Initialize the SQLite database"""
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    # Create table for latency history
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS latency_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            target_id TEXT NOT NULL,
            target_name TEXT NOT NULL,
            target_address TEXT NOT NULL,
            latency REAL,
            status TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create index for faster queries
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_target_timestamp 
        ON latency_history(target_id, timestamp DESC)
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully")


def save_latency_to_db(target_id, target_name, target_address, latency, status):
    """Save latency measurement to database"""
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO latency_history (target_id, target_name, target_address, latency, status)
            VALUES (?, ?, ?, ?, ?)
        ''', (target_id, target_name, target_address, latency, status))
        
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Error saving to database: {e}")


def get_latency_history(target_id, limit=15):
    """Get recent latency history for a target"""
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT latency, status, timestamp
            FROM latency_history
            WHERE target_id = ?
            ORDER BY timestamp DESC
            LIMIT ?
        ''', (target_id, limit))
        
        rows = cursor.fetchall()
        conn.close()
        
        # Reverse to get chronological order (oldest to newest)
        return [{'latency': row[0], 'status': row[1], 'timestamp': row[2]} for row in reversed(rows)]
    except Exception as e:
        print(f"Error reading from database: {e}")
        return []


def cleanup_old_data():
    """Clean up data older than 7 days"""
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        cutoff_date = datetime.now() - timedelta(days=7)
        cursor.execute('''
            DELETE FROM latency_history
            WHERE timestamp < ?
        ''', (cutoff_date.isoformat(),))
        
        deleted = cursor.rowcount
        conn.commit()
        conn.close()
        
        if deleted > 0:
            print(f"Cleaned up {deleted} old records")
    except Exception as e:
        print(f"Error cleaning up database: {e}")


def resolve_hostname(target):
    """Resolve hostname to IP address"""
    try:
        return socket.gethostbyname(target)
    except socket.gaierror:
        return None


def ping_target(target):
    """Ping a target and return average latency in ms"""
    try:
        response = ping(target, count=3, timeout=2)
        if response.success():
            # Calculate average RTT in milliseconds
            avg_latency = response.rtt_avg_ms
            return round(avg_latency, 2)
        else:
            return None
    except Exception as e:
        print(f"Error pinging {target}: {e}")
        return None


def background_ping_loop():
    """Background thread that continuously pings all targets"""
    while True:
        with lock:
            current_targets = list(targets.keys())
        
        for target_id in current_targets:
            with lock:
                if target_id not in targets:
                    continue
                target_info = targets[target_id]
            
            target_address = target_info['address']
            target_name = target_info['name']
            latency = ping_target(target_address)
            status = 'success' if latency is not None else 'timeout'
            
            # Save to database
            save_latency_to_db(target_id, target_name, target_address, latency, status)
            
            with lock:
                latency_results[target_id] = {
                    'target_id': target_id,
                    'name': target_name,
                    'address': target_address,
                    'latency': latency,
                    'timestamp': datetime.now().isoformat(),
                    'status': status
                }
        
        time.sleep(5)  # Wait 5 seconds before next ping cycle


def cleanup_loop():
    """Background thread that cleans up old data daily"""
    while True:
        time.sleep(86400)  # Wait 24 hours
        cleanup_old_data()


# Initialize database
init_database()

# Start background threads
ping_thread = threading.Thread(target=background_ping_loop, daemon=True)
ping_thread.start()

cleanup_thread = threading.Thread(target=cleanup_loop, daemon=True)
cleanup_thread.start()

@app.route('/')
def index():
    """Serve the main HTML page"""
    return send_from_directory('static', 'index.html')


@app.route('/style.css')
def serve_css():
    """Serve the CSS file"""
    return send_from_directory('static', 'style.css')


@app.route('/app.js')
def serve_js():
    """Serve the JavaScript file"""
    return send_from_directory('static', 'app.js')


@app.route('/api/targets', methods=['GET'])
def get_targets():
    """Get all targets"""
    with lock:
        return jsonify(list(targets.values()))


@app.route('/api/targets', methods=['POST'])
def add_target():
    """Add a new target"""
    data = request.json
    
    if not data or 'address' not in data:
        return jsonify({'error': 'Address is required'}), 400
    
    address = data['address'].strip()
    name = data.get('name', address).strip()
    
    # Validate address
    if not address:
        return jsonify({'error': 'Address cannot be empty'}), 400
    
    # Generate unique ID
    target_id = f"target_{len(targets)}_{int(time.time())}"
    
    with lock:
        targets[target_id] = {
            'id': target_id,
            'name': name,
            'address': address,
            'added_at': datetime.now().isoformat()
        }
    
    return jsonify({'message': 'Target added successfully', 'target_id': target_id}), 201


@app.route('/api/targets/<target_id>', methods=['DELETE'])
def delete_target(target_id):
    """Delete a target"""
    with lock:
        if target_id in targets:
            del targets[target_id]
            if target_id in latency_results:
                del latency_results[target_id]
            return jsonify({'message': 'Target deleted successfully'})
        else:
            return jsonify({'error': 'Target not found'}), 404


@app.route('/api/results', methods=['GET'])
def get_results():
    """Get all latency results"""
    with lock:
        return jsonify(list(latency_results.values()))


@app.route('/api/ping/<target_id>', methods=['POST'])
def manual_ping(target_id):
    """Manually trigger a ping for a specific target"""
    with lock:
        if target_id not in targets:
            return jsonify({'error': 'Target not found'}), 404
        target_info = targets[target_id]
    
    latency = ping_target(target_info['address'])
    status = 'success' if latency is not None else 'timeout'
    
    # Save to database
    save_latency_to_db(target_id, target_info['name'], target_info['address'], latency, status)
    
    result = {
        'target_id': target_id,
        'name': target_info['name'],
        'address': target_info['address'],
        'latency': latency,
        'timestamp': datetime.now().isoformat(),
        'status': status
    }
    
    with lock:
        latency_results[target_id] = result
    
    return jsonify(result)


@app.route('/api/history/<target_id>', methods=['GET'])
def get_target_history(target_id):
    """Get latency history for a specific target"""
    limit = request.args.get('limit', 15, type=int)
    history = get_latency_history(target_id, limit)
    return jsonify(history)


@app.route('/api/history', methods=['GET'])
def get_all_history():
    """Get latency history for all targets"""
    limit = request.args.get('limit', 15, type=int)
    
    with lock:
        target_ids = list(targets.keys())
    
    result = {}
    for target_id in target_ids:
        result[target_id] = get_latency_history(target_id, limit)
    
    return jsonify(result)


if __name__ == '__main__':
    # Add some default targets for testing
    default_targets = [
        {'name': 'Google DNS', 'address': '8.8.8.8'},
        {'name': 'Cloudflare DNS', 'address': '1.1.1.1'},
        {'name': 'Google', 'address': 'google.com'},
    ]
    
    with lock:
        for i, target in enumerate(default_targets):
            target_id = f"target_{i}_{int(time.time())}"
            targets[target_id] = {
                'id': target_id,
                'name': target['name'],
                'address': target['address'],
                'added_at': datetime.now().isoformat()
            }
    
    print("Starting Latency Monitor...")
    print("Open http://localhost:5300 in your browser")
    app.run(debug=True, host='0.0.0.0', port=5300, threaded=True)
