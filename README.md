# 🌐 Latency Monitoring Dashboard

A beautiful, real-time latency monitoring application that tracks network performance to multiple targets with stunning visualizations and historical data tracking.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/python-3.8%2B-brightgreen)
![Flask](https://img.shields.io/badge/flask-3.0.0-lightgrey)

## ✨ Features

### 🎯 Core Functionality
- **Real-time Latency Monitoring**: Continuous ICMP ping monitoring to multiple targets (IP addresses, DNS names, or FQDNs)
- **Dynamic Target Management**: Add and remove monitoring targets on-the-fly through the web interface
- **Background Processing**: Non-blocking ping operations using Python threading
- **Persistent Data Storage**: SQLite database for storing historical latency data (7-day retention)

### 📊 Visualization Modes

#### Card View (Matrix View)
- Beautiful glassmorphism card design with animated gradient backgrounds
- Color-coded latency indicators:
  - ⚡ **Excellent** (< 30ms) - Green
  - ✅ **Good** (30-100ms) - Blue
  - ⚠️ **Fair** (100-200ms) - Orange
  - 🐌 **Poor** (200-500ms) - Red
  - 🔥 **Bad** (> 500ms) - Dark Red
  - ❌ **Timeout** - Gray
- Smooth fade-in animations
- Responsive grid layout

#### Table View
- Compact tabular display for quick data scanning
- Sortable by latency (fastest targets first)
- All information at a glance
- **📈 Sparkline Graphs**: Inline mini-charts showing last 15 measurements
  - Area chart visualization with gradient fills
  - Color-coded to match current performance
  - Min/Max labels for context
  - Hover effects for better interaction

### ⚙️ Advanced Features
- **Configurable Auto-Refresh**: Choose your polling interval
  - 2 seconds (high-frequency monitoring)
  - 5 seconds (default, balanced)
  - 10 seconds (moderate updates)
  - 30 seconds (low bandwidth)
  - 60 seconds (minimal polling)
  - Manual/Paused mode
- **Countdown Timer**: Visual indicator showing time until next refresh
- **Manual Refresh**: Force immediate update with animated button
- **Persistent Settings**: User preferences saved in browser localStorage
- **Seamless Updates**: No page flicker, smooth transitions between states
- **Historical Data API**: RESTful endpoints for programmatic access

### 🎨 Design Elements
- Modern glassmorphism UI with backdrop blur effects
- Animated moving grid background
- Smooth color transitions and scale effects
- Responsive design for all screen sizes
- Professional gradient color schemes
- Emoji indicators for quick status recognition

---

## 📋 Prerequisites

Before installing the Latency Monitoring Dashboard, ensure you have the following:

### Required Software
- **Python 3.8 or higher**: [Download Python](https://www.python.org/downloads/)
  - Make sure to check "Add Python to PATH" during installation
- **pip**: Python package installer (included with Python 3.8+)
- **Administrator/Root privileges**: Required for ICMP ping operations on some systems

### System Requirements
- **Operating System**: Windows 10/11, Linux, macOS
- **RAM**: Minimum 512MB available
- **Disk Space**: ~50MB for application and dependencies
- **Network**: Active network connection for monitoring external targets

---

## 🚀 Installation Guide

### Step 1: Download or Clone the Project

```bash
# Option A: Clone from repository (if using git)
git clone <repository-url>
cd Latency-test

# Option B: Extract from ZIP
# Download and extract the ZIP file to your desired location
cd Latency-test
```

### Step 2: Create Virtual Environment (Recommended)

Creating a virtual environment isolates the project dependencies:

#### On Windows:
```powershell
# Create virtual environment
python -m venv app

# Activate virtual environment
.\app\Scripts\activate

# Your prompt should now show (app) prefix
```

#### On Linux/macOS:
```bash
# Create virtual environment
python3 -m venv app

# Activate virtual environment
source app/bin/activate

# Your prompt should now show (app) prefix
```

### Step 3: Install Dependencies

With the virtual environment activated:

```bash
pip install -r requirements.txt
```

This will install:
- **Flask 3.0.0**: Web framework
- **Flask-CORS 4.0.0**: Cross-Origin Resource Sharing support
- **pythonping 1.1.4**: Python ICMP ping library

### Step 4: Verify Installation

Check that all packages are installed correctly:

```bash
pip list
```

You should see Flask, Flask-CORS, and pythonping in the list.

---

## 🎮 Running the Application

### Start the Server

With your virtual environment activated:

```bash
python app.py
```

You should see output similar to:
```
 * Serving Flask app 'app'
 * Debug mode: off
WARNING: This is a development server. Do not use it in a production deployment.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
```

### Access the Web Interface

Open your web browser and navigate to:
```
http://localhost:5000
```

The dashboard will load with the animated gradient background and ready to accept targets.

### First Time Setup

Upon first run, the application will:
1. Create `latency_history.db` SQLite database file
2. Initialize the `latency_history` table
3. Start background ping and cleanup threads
4. Begin serving the web interface

---

## 📖 User Guide

### Adding Monitoring Targets

1. Locate the **"Add New Target"** section at the top of the dashboard
2. Enter target information:
   - **Target Name**: Friendly name (e.g., "Google DNS", "My Server")
   - **IP/DNS/FQDN**: The address to monitor (e.g., `8.8.8.8`, `google.com`, `server.example.com`)
3. Click **"Add Target"** button
4. The target will appear in both Card View and Table View
5. Monitoring begins automatically within 5 seconds

**Supported Target Formats:**
- IPv4 addresses: `192.168.1.1`, `8.8.8.8`
- Domain names: `google.com`, `cloudflare.com`
- FQDNs: `dns.google.com`, `one.one.one.one`

### Removing Targets

#### From Card View:
1. Locate the target card you want to remove
2. Click the **"Delete"** button at the bottom of the card
3. Confirm the deletion in the browser prompt
4. The target will fade out and be removed

#### From Table View:
1. Find the target row in the table
2. Click the **"Delete"** button in the "Actions" column
3. Confirm the deletion
4. The row will animate out and disappear

### Switching Between Views

- **Card View Tab**: Click to display the matrix grid of colorful cards
- **Table View Tab**: Click to see the compact table with sparklines

The active tab is highlighted, and views update seamlessly.

### Configuring Refresh Settings

1. Locate the **"⏱️ Refresh Interval"** dropdown in the controls section
2. Select your preferred interval:
   - **2 seconds**: Real-time monitoring (high frequency)
   - **5 seconds**: Default, balanced performance
   - **10 seconds**: Moderate updates
   - **30 seconds**: Conservative polling
   - **1 minute**: Minimal network usage
   - **Paused**: Stop automatic refresh (manual only)
3. The countdown timer will update to reflect your choice
4. Settings are automatically saved to your browser

### Manual Refresh

Click the **"🔄 Refresh Now"** button at any time to:
- Force immediate ping cycle
- Update all displays
- Restart the countdown timer

The button will spin during the refresh operation.

### Understanding Sparkline Graphs

In **Table View**, each target has a sparkline graph showing historical performance:

- **Area Chart**: Filled gradient area showing latency trend
- **Line Graph**: Precise latency values connected by line
- **Data Points**: Small dots marking each measurement
- **Labels**: Min and max latency values in corners
- **Colors**: Match the current performance status
- **Hover Effect**: Slight zoom for better visibility

Sparklines update automatically with each refresh, showing the most recent 15 measurements.

---

## 🏗️ Technical Architecture

### Backend (Flask + Python)

#### File: `app.py`

**Core Components:**

1. **Database Layer**:
   - SQLite database: `latency_history.db`
   - Table: `latency_history` with indexed queries
   - Automatic 7-day data retention
   - Cleanup thread runs daily at midnight

2. **Ping Engine**:
   - Uses `pythonping` library for ICMP pings
   - Background thread with 5-second intervals
   - Timeout: 2 seconds per target
   - Results stored in-memory (current) and database (historical)

3. **API Endpoints**:
   ```
   GET  /                     - Serve main HTML page
   GET  /api/results          - Get current latency results for all targets
   GET  /api/history          - Get historical data for all targets (limit param)
   GET  /api/history/<id>     - Get historical data for specific target
   POST /api/targets          - Add new monitoring target
   DELETE /api/targets/<id>   - Remove monitoring target
   ```

4. **Threading Architecture**:
   - Main Flask thread (web server)
   - Background ping thread (daemon)
   - Cleanup thread (daemon, runs daily)

#### Database Schema:

```sql
CREATE TABLE latency_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_id TEXT NOT NULL,
    target_name TEXT NOT NULL,
    target_address TEXT NOT NULL,
    latency REAL,
    status TEXT NOT NULL,
    timestamp TEXT NOT NULL
);

CREATE INDEX idx_target_time 
ON latency_history(target_id, timestamp DESC);
```

### Frontend (Vanilla JavaScript)

#### File: `static/app.js`

**Key Functions:**

- `loadResults()`: Fetch current and historical data via parallel API calls
- `updateMatrixGrid()`: Update card view with smooth transitions
- `updateMatrixTable()`: Update table view and sparklines
- `addTarget()`: POST new target to backend
- `deleteTarget()`: DELETE target from monitoring
- `startAutoRefresh()`: Manage polling timer with countdown
- `drawSparkline()`: Render canvas-based mini-charts
- `getLatencyClass()`: Determine performance category

**State Management:**
- Uses browser localStorage for:
  - Refresh interval preference
  - Last known good settings
- No external state management libraries required

#### File: `static/style.css`

**Design System:**

- **Color Palette**:
  - Excellent: Green (`#10b981`)
  - Good: Blue (`#3b82f6`)
  - Fair: Orange (`#f59e0c`)
  - Poor: Red (`#ef4444`)
  - Bad: Dark Red (`#991b1b`)
  - Timeout: Gray (`#6b7280`)

- **Animations**:
  - `gradientShift`: Background color animation (15s loop)
  - `gridMove`: Moving grid pattern (20s loop)
  - `fadeIn/fadeOut`: Element transitions
  - `scaleIn/scaleOut`: Card appearance
  - `slideIn`: Table row entrance
  - `spin`: Refresh button rotation
  - `pulse`: Attention-grabbing effect

- **Effects**:
  - Glassmorphism: `backdrop-filter: blur(10px)`
  - Gradients: Linear gradients for depth
  - Shadows: Layered box-shadows for elevation
  - Transitions: Smooth 0.3s cubic-bezier easing

### Data Flow

```
User Action (Add Target)
    ↓
Frontend POST → /api/targets
    ↓
Backend adds to targets list
    ↓
Background thread detects new target
    ↓
Ping executed every 5 seconds
    ↓
Results saved to:
    - In-memory dict (current_results)
    - SQLite database (latency_history)
    ↓
Frontend polls → /api/results + /api/history
    ↓
UI updates:
    - Card View: Color-coded cards
    - Table View: Rows with sparklines
    ↓
localStorage saves user preferences
```

---

## 🔧 Configuration Options

### Changing Default Ping Interval

Edit `app.py`, line ~70:

```python
def background_ping_loop():
    while True:
        # ... ping logic ...
        time.sleep(5)  # Change to desired interval (seconds)
```

### Modifying Data Retention Period

Edit `app.py`, line ~130:

```python
def cleanup_old_data():
    cutoff_date = datetime.now() - timedelta(days=7)  # Change days=7
```

### Adjusting Sparkline Display Count

Edit `static/app.js`, line ~200:

```javascript
const historyResponse = await fetch(`${API_BASE_URL}/history?limit=15`);
// Change limit=15 to desired number of data points
```

### Customizing Color Thresholds

Edit `static/app.js`, lines ~153-165:

```javascript
if (latency < 30) {        // Excellent threshold
    return 'excellent';
} else if (latency < 100) { // Good threshold
    return 'good';
} // ... modify as needed
```

---

## 🐛 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'flask'"

**Solution:**
```bash
# Ensure virtual environment is activated
# Windows:
.\app\Scripts\activate

# Linux/macOS:
source app/bin/activate

# Reinstall dependencies
pip install -r requirements.txt
```

---

### Issue: "Permission denied" or "Operation not permitted" for ping

**Solution:**

**Windows**: Run PowerShell or CMD as Administrator
```powershell
# Right-click PowerShell → "Run as Administrator"
cd C:\WebApp\Latency-test
.\app\Scripts\activate
python app.py
```

**Linux**:
```bash
# Option 1: Run with sudo (not recommended for production)
sudo python3 app.py

# Option 2: Grant capabilities (recommended)
sudo setcap cap_net_raw+ep $(which python3)
python3 app.py
```

**macOS**:
```bash
sudo python3 app.py
```

---

### Issue: Port 5000 already in use

**Solution:**

Change the port in `app.py`:

```python
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5300)  # Use different port
```

Then access at `http://localhost:5300`

---

### Issue: Sparklines not displaying

**Solution:**

1. Check browser console (F12) for JavaScript errors
2. Ensure Canvas is supported (all modern browsers support it)
3. Verify historical data is being collected:
   ```bash
   # Check database contents
   sqlite3 latency_history.db
   SELECT COUNT(*) FROM latency_history;
   .exit
   ```
4. Wait for at least one refresh cycle (15 data points = ~75 seconds at 5s interval)

---

### Issue: Targets not updating

**Solution:**

1. Check if background thread is running (no error messages in console)
2. Verify network connectivity:
   ```bash
   ping 8.8.8.8
   ```
3. Restart the application:
   ```bash
   # Press CTRL+C to stop
   python app.py
   ```
4. Check target format (must be valid IP/DNS/FQDN)

---

### Issue: Database locked errors

**Solution:**

This can occur if multiple instances are running:

```bash
# Stop all instances
# Windows: CTRL+C or close terminal
# Linux/macOS: pkill -f app.py

# Remove lock (if file exists)
rm latency_history.db-journal

# Restart
python app.py
```

---

## 📁 Project Structure

```
Latency-test/
│
├── app.py                      # Flask backend server
├── requirements.txt            # Python dependencies
├── README.md                   # This documentation
├── latency_history.db          # SQLite database (created on first run)
│
├── static/                     # Frontend assets
│   ├── index.html             # Main HTML page
│   ├── app.js                 # JavaScript application logic
│   └── style.css              # Styles and animations
│
└── app/                        # Virtual environment (created by user)
    ├── Scripts/               # Windows executables
    ├── Lib/                   # Python libraries
    └── pyvenv.cfg             # Virtual env configuration
```

---

## 🔐 Security Considerations

### Development vs Production

⚠️ **This application is designed for development/internal use**

If deploying to production or exposing to the internet:

1. **Use a production WSGI server**:
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```

2. **Add authentication**:
   - Implement Flask-Login
   - Add API key authentication
   - Use reverse proxy with HTTP Basic Auth

3. **Enable HTTPS**:
   - Use reverse proxy (nginx, Apache)
   - Obtain SSL certificate (Let's Encrypt)

4. **Input validation**:
   - Sanitize target names and addresses
   - Rate limit API endpoints
   - Implement CSRF protection

5. **Database security**:
   - Use PostgreSQL instead of SQLite for concurrent access
   - Implement prepared statements (already done)
   - Regular backups

---

## 🚀 Advanced Usage

### Running on Different Network Interface

```python
# Edit app.py
if __name__ == '__main__':
    app.run(host='192.168.1.100', port=5000)  # Specific IP
```

### Accessing from Other Computers

1. Find your computer's IP address:
   ```bash
   # Windows
   ipconfig
   
   # Linux/macOS
   ifconfig
   ```

2. Ensure app is running with `host='0.0.0.0'`

3. Access from other device:
   ```
   http://<your-ip>:5000
   ```

4. Configure firewall to allow port 5000

### API Integration

Programmatically access latency data:

```python
import requests

# Get current results
response = requests.get('http://localhost:5000/api/results')
data = response.json()

# Get historical data
history = requests.get('http://localhost:5000/api/history?limit=50')
historical_data = history.json()

# Add target programmatically
new_target = {
    'name': 'My Server',
    'address': '10.0.0.50'
}
requests.post('http://localhost:5000/api/targets', json=new_target)
```

### Exporting Data

Export historical data to CSV:

```bash
sqlite3 latency_history.db
.headers on
.mode csv
.output latency_export.csv
SELECT * FROM latency_history WHERE target_name = 'Google DNS';
.quit
```

---

## 🎯 Future Enhancement Ideas

- [ ] Email/SMS alerts for prolonged outages
- [ ] Custom latency thresholds per target
- [ ] Multi-protocol support (TCP, HTTP, HTTPS)
- [ ] Packet loss percentage tracking
- [ ] Jitter measurement
- [ ] Comparison graphs between targets
- [ ] Export to PDF/PNG reports
- [ ] Dark mode toggle
- [ ] Target groups/categories
- [ ] Geolocation visualization
- [ ] Integration with monitoring systems (Prometheus, Grafana)
- [ ] Mobile app companion

---

## 📝 License

This project is provided as-is for monitoring and educational purposes.

---

## 🤝 Support

For issues, questions, or feature requests:

1. Check the Troubleshooting section above
2. Review the GitHub Issues (if applicable)
3. Check application logs in terminal/console
4. Verify Python and dependencies are up to date

---

## 📊 Performance Notes

- **Memory Usage**: ~50-100MB depending on target count
- **CPU Usage**: Minimal (<5%) during normal operation
- **Database Size**: ~1MB per target per day (with 5s interval)
- **Network Bandwidth**: ~1KB per target per ping
- **Browser Compatibility**: Chrome 90+, Firefox 88+, Edge 90+, Safari 14+

---

## 🎓 Technology Stack Summary

| Component | Technology | Version |
|-----------|-----------|---------|
| Backend Framework | Flask | 3.0.0 |
| Ping Library | pythonping | 1.1.4 |
| CORS Support | Flask-CORS | 4.0.0 |
| Database | SQLite3 | Built-in |
| Frontend | Vanilla JavaScript | ES6+ |
| Styling | CSS3 | - |
| Charts | HTML5 Canvas | - |
| HTTP Server | Flask Dev Server | - |

---

**Made with ❤️ for network monitoring enthusiasts**

*Last Updated: March 31, 2026*
