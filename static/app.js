// API configuration
const API_BASE_URL = `${window.location.origin}/api`;
const DEFAULT_REFRESH_INTERVAL = 5000; // 5 seconds

// State
let refreshTimer = null;
let currentRefreshInterval = DEFAULT_REFRESH_INTERVAL;
let nextRefreshTime = null;
let countdownTimer = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Set up event listeners
    document.getElementById('addTargetForm').addEventListener('submit', handleAddTarget);
    
    // Set up tab switching
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    
    // Set up refresh interval control
    const refreshSelect = document.getElementById('refreshInterval');
    
    // Load saved refresh interval from localStorage
    const savedInterval = localStorage.getItem('refreshInterval');
    if (savedInterval !== null) {
        currentRefreshInterval = parseInt(savedInterval);
        refreshSelect.value = savedInterval;
    }
    
    refreshSelect.addEventListener('change', (e) => {
        const newInterval = parseInt(e.target.value);
        currentRefreshInterval = newInterval;
        localStorage.setItem('refreshInterval', newInterval);
        
        // Restart auto-refresh with new interval
        startAutoRefresh();
        
        // Show feedback message
        if (newInterval === 0) {
            showMessage('Auto-refresh paused', 'info');
        } else {
            const seconds = newInterval / 1000;
            showMessage(`Refresh interval set to ${seconds}s`, 'success');
        }
    });
    
    // Set up manual refresh button
    document.getElementById('manualRefresh').addEventListener('click', () => {
        const btn = document.getElementById('manualRefresh');
        btn.classList.add('refreshing');
        
        loadResults().then(() => {
            setTimeout(() => {
                btn.classList.remove('refreshing');
            }, 1000);
            
            // Reset the countdown timer
            if (currentRefreshInterval > 0) {
                nextRefreshTime = Date.now() + currentRefreshInterval;
                updateCountdown();
            }
        });
    });
    
    // Start auto-refresh
    startAutoRefresh();
    
    // Initial load
    loadResults();
}

function startAutoRefresh() {
    // Clear existing timers
    if (refreshTimer) {
        clearInterval(refreshTimer);
        refreshTimer = null;
    }
    if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }
    
    // Update countdown display
    updateCountdown();
    
    // Don't start timer if interval is 0 (paused)
    if (currentRefreshInterval === 0) {
        return;
    }
    
    // Set next refresh time
    nextRefreshTime = Date.now() + currentRefreshInterval;
    
    // Start countdown timer
    countdownTimer = setInterval(updateCountdown, 1000);
    updateCountdown();
    
    // Set up refresh timer
    refreshTimer = setInterval(() => {
        loadResults();
        nextRefreshTime = Date.now() + currentRefreshInterval;
    }, currentRefreshInterval);
}

function updateCountdown() {
    const nextRefreshElement = document.getElementById('nextRefresh');
    
    if (currentRefreshInterval === 0) {
        nextRefreshElement.textContent = '⏸️ Auto-refresh paused';
        nextRefreshElement.style.color = '#f59e0b';
        return;
    }
    
    if (!nextRefreshTime) {
        nextRefreshElement.textContent = '';
        return;
    }
    
    nextRefreshElement.style.color = '#9ca3af';
    const remaining = Math.max(0, Math.ceil((nextRefreshTime - Date.now()) / 1000));
    
    if (remaining > 0) {
        nextRefreshElement.textContent = `Next refresh in ${remaining}s`;
    } else {
        nextRefreshElement.textContent = 'Refreshing...';
    }
}

async function handleAddTarget(event) {
    event.preventDefault();
    
    const name = document.getElementById('targetName').value.trim();
    const address = document.getElementById('targetAddress').value.trim();
    
    if (!address) {
        showMessage('Please enter a valid address', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/targets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name || address,
                address: address
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Target added successfully!', 'success');
            document.getElementById('addTargetForm').reset();
            loadResults();
        } else {
            showMessage(data.error || 'Failed to add target', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
        console.error('Error adding target:', error);
    }
}

async function handleDeleteTarget(targetId) {
    if (!confirm('Are you sure you want to delete this target?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/targets/${targetId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Target deleted successfully!', 'success');
            loadResults();
        } else {
            showMessage(data.error || 'Failed to delete target', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
        console.error('Error deleting target:', error);
    }
}

async function loadResults() {
    try {
        const [resultsResponse, historyResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/results`),
            fetch(`${API_BASE_URL}/history?limit=15`)
        ]);
        
        if (!resultsResponse.ok) {
            throw new Error('Failed to fetch results');
        }
        
        const results = await resultsResponse.json();
        const history = historyResponse.ok ? await historyResponse.json() : {};
        
        // Update status bar
        updateStatusBar(results);
        
        // Update both views with history data
        updateMatrixGrid(results);
        updateMatrixTable(results, history);
        
    } catch (error) {
        console.error('Error loading results:', error);
        const matrixGrid = document.getElementById('matrixGrid');
        matrixGrid.innerHTML = '<div class="loading">⚠️ Error loading data. Please check if the server is running.</div>';
        
        const tableBody = document.getElementById('matrixTableBody');
        tableBody.innerHTML = '<tr><td colspan="7" class="loading">⚠️ Error loading data. Please check if the server is running.</td></tr>';
    }
}

function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    
    if (tabName === 'cards') {
        document.getElementById('cardsTab').classList.add('active');
    } else if (tabName === 'table') {
        document.getElementById('tableTab').classList.add('active');
    }
}

function updateStatusBar(results) {
    document.getElementById('totalTargets').textContent = results.length;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    const lastUpdatedElement = document.getElementById('lastUpdated');
    
    // Add pulse effect
    lastUpdatedElement.style.transition = 'transform 0.2s ease';
    lastUpdatedElement.style.transform = 'scale(1.1)';
    lastUpdatedElement.textContent = timeString;
    
    setTimeout(() => {
        lastUpdatedElement.style.transform = 'scale(1)';
    }, 200);
}

function updateMatrixGrid(results) {
    const matrixGrid = document.getElementById('matrixGrid');
    
    if (results.length === 0) {
        matrixGrid.innerHTML = '<div class="loading">🎯 No targets configured. Add a target to get started!</div>';
        return;
    }
    
    // Sort results by latency (fastest first, timeouts last)
    results.sort((a, b) => {
        if (a.status === 'timeout' && b.status !== 'timeout') return 1;
        if (a.status !== 'timeout' && b.status === 'timeout') return -1;
        if (a.latency === null) return 1;
        if (b.latency === null) return -1;
        return a.latency - b.latency;
    });
    
    // Get existing cards
    const existingCards = {};
    matrixGrid.querySelectorAll('.matrix-card').forEach(card => {
        const id = card.dataset.targetId;
        if (id) existingCards[id] = card;
    });
    
    // Track which targets we've processed
    const processedIds = new Set();
    
    // Update or create cards
    results.forEach((result, index) => {
        processedIds.add(result.target_id);
        const existingCard = existingCards[result.target_id];
        
        if (existingCard) {
            // Update existing card seamlessly
            updateCardContent(existingCard, result);
        } else {
            // Create new card
            const cardHTML = createMatrixCard(result);
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = cardHTML;
            const newCard = tempDiv.firstElementChild;
            newCard.style.animationDelay = `${index * 0.05}s`;
            matrixGrid.appendChild(newCard);
            
            // Add delete button event listener
            const deleteBtn = newCard.querySelector('.btn-delete');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => handleDeleteTarget(result.target_id));
            }
        }
    });
    
    // Remove cards that no longer exist
    Object.keys(existingCards).forEach(id => {
        if (!processedIds.has(id)) {
            existingCards[id].style.animation = 'scaleOut 0.3s ease';
            setTimeout(() => {
                if (existingCards[id].parentNode === matrixGrid) {
                    matrixGrid.removeChild(existingCards[id]);
                }
            }, 300);
        }
    });
    
    // Reorder cards if needed
    const currentOrder = Array.from(matrixGrid.children);
    const desiredOrder = results.map(r => r.target_id);
    let needsReorder = false;
    
    currentOrder.forEach((card, i) => {
        if (card.dataset.targetId !== desiredOrder[i]) {
            needsReorder = true;
        }
    });
    
    if (needsReorder) {
        results.forEach(result => {
            const card = matrixGrid.querySelector(`[data-target-id="${result.target_id}"]`);
            if (card) {
                matrixGrid.appendChild(card);
            }
        });
    }
}

function updateCardContent(card, result) {
    const { latency, status } = result;
    
    // Determine latency class and display
    let latencyClass = 'timeout';
    let latencyDisplay = '⏱️ Timeout';
    let statusEmoji = '🔴';
    let performanceLabel = '❌ Timeout';
    
    if (status === 'success' && latency !== null) {
        latencyDisplay = `${latency}<span style="font-size: 1rem; opacity: 0.7;">ms</span>`;
        statusEmoji = '🟢';
        
        if (latency < 30) {
            latencyClass = 'excellent';
            performanceLabel = '⚡ Excellent';
        } else if (latency < 100) {
            latencyClass = 'good';
            performanceLabel = '✅ Good';
        } else if (latency < 200) {
            latencyClass = 'fair';
            performanceLabel = '⚠️ Fair';
        } else if (latency < 500) {
            latencyClass = 'poor';
            performanceLabel = '🐌 Poor';
        } else {
            latencyClass = 'bad';
            performanceLabel = '🔥 Bad';
        }
    }
    
    // Update card class if changed
    const oldClass = ['excellent', 'good', 'fair', 'poor', 'bad', 'timeout'].find(c => card.classList.contains(c));
    if (oldClass !== latencyClass) {
        if (oldClass) card.classList.remove(oldClass);
        card.classList.add(latencyClass);
    }
    
    // Update latency value with transition
    const latencyElement = card.querySelector('.card-latency');
    if (latencyElement && latencyElement.innerHTML !== latencyDisplay) {
        latencyElement.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        latencyElement.style.transform = 'scale(1.1)';
        latencyElement.style.opacity = '0.5';
        
        setTimeout(() => {
            latencyElement.innerHTML = latencyDisplay;
            latencyElement.style.transform = 'scale(1)';
            latencyElement.style.opacity = '1';
        }, 150);
    }
    
    // Update status
    const statusElement = card.querySelector('.card-status');
    if (statusElement) {
        statusElement.textContent = `${statusEmoji} ${performanceLabel}`;
    }
}

function createMatrixCard(result) {
    const { target_id, name, address, latency, status } = result;
    
    // Determine latency class and status emoji
    let latencyClass = 'timeout';
    let latencyDisplay = '⏱️ Timeout';
    let statusEmoji = '🔴';
    
    if (status === 'success' && latency !== null) {
        latencyDisplay = `${latency}<span style="font-size: 1rem; opacity: 0.7;">ms</span>`;
        statusEmoji = '🟢';
        
        if (latency < 30) {
            latencyClass = 'excellent';
        } else if (latency < 100) {
            latencyClass = 'good';
        } else if (latency < 200) {
            latencyClass = 'fair';
        } else if (latency < 500) {
            latencyClass = 'poor';
        } else {
            latencyClass = 'bad';
        }
    }
    
    // Performance label
    let performanceLabel = {
        'excellent': '⚡ Excellent',
        'good': '✅ Good',
        'fair': '⚠️ Fair',
        'poor': '🐌 Poor',
        'bad': '🔥 Bad',
        'timeout': '❌ Timeout'
    }[latencyClass];
    
    return `
        <div class="matrix-card ${latencyClass}" data-target-id="${target_id}">
            <div class="card-name">${escapeHtml(name)}</div>
            <div class="card-address">📍 ${escapeHtml(address)}</div>
            <div class="card-latency">${latencyDisplay}</div>
            <div class="card-status">${statusEmoji} ${performanceLabel}</div>
            <button id="delete-${target_id}" class="btn-delete">🗑️ Delete</button>
        </div>
    `;
}

function updateMatrixTable(results, history = {}) {
    const tableBody = document.getElementById('matrixTableBody');
    
    if (results.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="loading">🎯 No targets configured. Add a target to get started!</td></tr>';
        return;
    }
    
    // Sort results by latency (fastest first, timeouts last)
    results.sort((a, b) => {
        if (a.status === 'timeout' && b.status !== 'timeout') return 1;
        if (a.status !== 'timeout' && b.status === 'timeout') return -1;
        if (a.latency === null) return 1;
        if (b.latency === null) return -1;
        return a.latency - b.latency;
    });
    
    // Get existing rows
    const existingRows = {};
    tableBody.querySelectorAll('tr[data-target-id]').forEach(row => {
        const id = row.dataset.targetId;
        if (id) existingRows[id] = row;
    });
    
    // Track which targets we've processed
    const processedIds = new Set();
    
    // Update or create rows
    results.forEach(result => {
        processedIds.add(result.target_id);
        const existingRow = existingRows[result.target_id];
        const targetHistory = history[result.target_id] || [];
        
        if (existingRow) {
            // Update existing row seamlessly
            updateTableRow(existingRow, result, targetHistory);
        } else {
            // Create new row
            const newRow = createTableRow(result, targetHistory);
            tableBody.appendChild(newRow);
        }
    });
    
    // Remove rows that no longer exist
    Object.keys(existingRows).forEach(id => {
        if (!processedIds.has(id)) {
            existingRows[id].style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                if (existingRows[id].parentNode === tableBody) {
                    tableBody.removeChild(existingRows[id]);
                }
            }, 300);
        }
    });
}

function createTableRow(result, history = []) {
    const { target_id, name, address, latency, status, timestamp } = result;
    
    // Determine latency class
    let latencyClass = 'timeout';
    let latencyDisplay = 'Timeout';
    let performanceLabel = '❌ Timeout';
    
    if (status === 'success' && latency !== null) {
        latencyDisplay = `${latency}ms`;
        
        if (latency < 30) {
            latencyClass = 'excellent';
            performanceLabel = '⚡ Excellent';
        } else if (latency < 100) {
            latencyClass = 'good';
            performanceLabel = '✅ Good';
        } else if (latency < 200) {
            latencyClass = 'fair';
            performanceLabel = '⚠️ Fair';
        } else if (latency < 500) {
            latencyClass = 'poor';
            performanceLabel = '🐌 Poor';
        } else {
            latencyClass = 'bad';
            performanceLabel = '🔥 Bad';
        }
    }
    
    // Format timestamp
    const timeStr = timestamp ? new Date(timestamp).toLocaleTimeString() : '-';
    
    const row = document.createElement('tr');
    row.dataset.targetId = target_id;
    row.innerHTML = `
        <td class="table-target-name">${escapeHtml(name)}</td>
        <td class="table-address">${escapeHtml(address)}</td>
        <td><span class="table-latency ${latencyClass}">${latencyDisplay}</span></td>
        <td class="sparkline-cell"><canvas class="sparkline-canvas" data-target-id="${target_id}" width="150" height="40"></canvas></td>
        <td><span class="table-status ${latencyClass}">${performanceLabel}</span></td>
        <td class="table-timestamp">${timeStr}</td>
        <td><button class="btn-delete-small" data-delete-id="${target_id}">🗑️ Delete</button></td>
    `;
    
    // Add delete button listener
    const deleteBtn = row.querySelector('.btn-delete-small');
    deleteBtn.addEventListener('click', () => handleDeleteTarget(target_id));
    
    // Draw sparkline
    setTimeout(() => {
        const canvas = row.querySelector('.sparkline-canvas');
        if (canvas) {
            drawSparkline(canvas, history, latencyClass);
        }
    }, 0);
    
    return row;
}

function updateTableRow(row, result, history = []) {
    const { latency, status, timestamp } = result;
    
    // Determine latency class
    let latencyClass = 'timeout';
    let latencyDisplay = 'Timeout';
    let performanceLabel = '❌ Timeout';
    
    if (status === 'success' && latency !== null) {
        latencyDisplay = `${latency}ms`;
        
        if (latency < 30) {
            latencyClass = 'excellent';
            performanceLabel = '⚡ Excellent';
        } else if (latency < 100) {
            latencyClass = 'good';
            performanceLabel = '✅ Good';
        } else if (latency < 200) {
            latencyClass = 'fair';
            performanceLabel = '⚠️ Fair';
        } else if (latency < 500) {
            latencyClass = 'poor';
            performanceLabel = '🐌 Poor';
        } else {
            latencyClass = 'bad';
            performanceLabel = '🔥 Bad';
        }
    }
    
    // Update latency with transition
    const latencyElement = row.querySelector('.table-latency');
    if (latencyElement) {
        const oldClass = ['excellent', 'good', 'fair', 'poor', 'bad', 'timeout'].find(c => latencyElement.classList.contains(c));
        if (oldClass !== latencyClass) {
            if (oldClass) latencyElement.classList.remove(oldClass);
            latencyElement.classList.add(latencyClass);
        }
        
        if (latencyElement.textContent !== latencyDisplay) {
            latencyElement.style.transform = 'scale(1.1)';
            latencyElement.style.opacity = '0.5';
            
            setTimeout(() => {
                latencyElement.textContent = latencyDisplay;
                latencyElement.style.transform = 'scale(1)';
                latencyElement.style.opacity = '1';
            }, 150);
        }
    }
    
    // Update sparkline
    const canvas = row.querySelector('.sparkline-canvas');
    if (canvas) {
        drawSparkline(canvas, history, latencyClass);
    }
    
    // Update status badge
    const statusElement = row.querySelector('.table-status');
    if (statusElement) {
        const oldClass = ['excellent', 'good', 'fair', 'poor', 'bad', 'timeout'].find(c => statusElement.classList.contains(c));
        if (oldClass !== latencyClass) {
            if (oldClass) statusElement.classList.remove(oldClass);
            statusElement.classList.add(latencyClass);
        }
        statusElement.textContent = performanceLabel;
    }
    
    // Update timestamp
    const timestampElement = row.querySelector('.table-timestamp');
    if (timestampElement && timestamp) {
        const timeStr = new Date(timestamp).toLocaleTimeString();
        timestampElement.textContent = timeStr;
    }
}

// Draw sparkline chart showing historical latency data
function drawSparkline(canvas, history, latencyClass) {
    if (!canvas || !history || history.length === 0) {
        // Clear canvas if no data
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No data', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 2;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Extract latency values, filter out timeouts
    const values = history
        .filter(h => h.status === 'success' && h.latency !== null)
        .map(h => h.latency);
    
    if (values.length === 0) {
        // All timeouts, show flat line
        ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('All timeouts', width / 2, height / 2);
        return;
    }
    
    // Calculate min and max for scaling
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1; // Avoid division by zero
    
    // Determine color based on latency class
    const colorMap = {
        'excellent': { fill: 'rgba(16, 185, 129, 0.2)', stroke: 'rgba(16, 185, 129, 1)', line: 'rgba(16, 185, 129, 0.5)' },
        'good': { fill: 'rgba(59, 130, 246, 0.2)', stroke: 'rgba(59, 130, 246, 1)', line: 'rgba(59, 130, 246, 0.5)' },
        'fair': { fill: 'rgba(251, 146, 60, 0.2)', stroke: 'rgba(251, 146, 60, 1)', line: 'rgba(251, 146, 60, 0.5)' },
        'poor': { fill: 'rgba(245, 158, 11, 0.2)', stroke: 'rgba(245, 158, 11, 1)', line: 'rgba(245, 158, 11, 0.5)' },
        'bad': { fill: 'rgba(239, 68, 68, 0.2)', stroke: 'rgba(239, 68, 68, 1)', line: 'rgba(239, 68, 68, 0.5)' },
        'timeout': { fill: 'rgba(127, 29, 29, 0.2)', stroke: 'rgba(127, 29, 29, 1)', line: 'rgba(127, 29, 29, 0.5)' }
    };
    
    const colors = colorMap[latencyClass] || colorMap['timeout'];
    
    // Calculate point spacing
    const pointSpacing = (width - padding * 2) / (values.length - 1 || 1);
    
    // Draw area chart
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    
    // Draw points
    values.forEach((value, index) => {
        const x = padding + (index * pointSpacing);
        const y = height - padding - ((value - min) / range) * (height - padding * 2);
        
        if (index === 0) {
            ctx.lineTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    // Complete the area path
    ctx.lineTo(padding + (values.length - 1) * pointSpacing, height - padding);
    ctx.lineTo(padding, height - padding);
    ctx.closePath();
    
    // Fill the area
    ctx.fillStyle = colors.fill;
    ctx.fill();
    
    // Draw the line
    ctx.beginPath();
    values.forEach((value, index) => {
        const x = padding + (index * pointSpacing);
        const y = height - padding - ((value - min) / range) * (height - padding * 2);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Draw points
    ctx.fillStyle = colors.stroke;
    values.forEach((value, index) => {
        const x = padding + (index * pointSpacing);
        const y = height - padding - ((value - min) / range) * (height - padding * 2);
        
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, 2 * Math.PI);
        ctx.fill();
    });
    
    // Draw min/max labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '8px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.round(max)}ms`, 2, 8);
    ctx.fillText(`${Math.round(min)}ms`, 2, height - 2);
}

function showMessage(text, type = 'info') {
    const container = document.getElementById('messageContainer');
    
    // Add emoji prefix based on type
    const emoji = {
        'success': '✅ ',
        'error': '❌ ',
        'info': 'ℹ️ '
    }[type] || '';
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = emoji + text;
    
    container.appendChild(messageDiv);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (container.contains(messageDiv)) {
                container.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add slideOut animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
