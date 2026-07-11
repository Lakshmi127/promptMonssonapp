/**
 * MonsoonGuard AI - Alerts Manager
 * Handles Web Push API for real-time weather alerts
 */

class AlertsManager {
    constructor() {
        this.subscription = null;
        this.registration = null;
        this.alertHistory = [];
        this.settings = {
            pushEnabled: false,
            severeOnly: false,
            dailyForecast: false
        };
    }
    
    /**
     * Initialize the alerts system
     */
    async initialize() {
        // Load settings from storage
        await this.loadSettings();
        
        // Load alert history
        await this.loadAlertHistory();
        
        // Check for service worker support
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            try {
                this.registration = await navigator.serviceWorker.ready;
                this.subscription = await this.registration.pushManager.getSubscription();
                
                this.updateUI();
            } catch (error) {
                console.error('Service worker registration error:', error);
            }
        } else {
            console.warn('Push notifications not supported');
        }
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    /**
     * Setup event listeners for alert controls
     */
    setupEventListeners() {
        const pushToggle = document.getElementById('push-toggle');
        const severeOnlyToggle = document.getElementById('severe-only-toggle');
        const dailyForecastToggle = document.getElementById('daily-forecast-toggle');
        
        if (pushToggle) {
            pushToggle.checked = this.settings.pushEnabled;
            pushToggle.addEventListener('change', (e) => this.handlePushToggle(e.target.checked));
        }
        
        if (severeOnlyToggle) {
            severeOnlyToggle.checked = this.settings.severeOnly;
            severeOnlyToggle.addEventListener('change', (e) => {
                this.settings.severeOnly = e.target.checked;
                this.saveSettings();
            });
        }
        
        if (dailyForecastToggle) {
            dailyForecastToggle.checked = this.settings.dailyForecast;
            dailyForecastToggle.addEventListener('change', (e) => {
                this.settings.dailyForecast = e.target.checked;
                this.saveSettings();
            });
        }
    }
    
    /**
     * Handle push notification toggle
     */
    async handlePushToggle(enabled) {
        if (enabled) {
            try {
                await this.subscribeToPush();
                this.settings.pushEnabled = true;
            } catch (error) {
                console.error('Failed to subscribe to push:', error);
                this.settings.pushEnabled = false;
                this.showNotification('Failed to enable push notifications', 'error');
            }
        } else {
            try {
                await this.unsubscribeFromPush();
                this.settings.pushEnabled = false;
            } catch (error) {
                console.error('Failed to unsubscribe:', error);
            }
        }
        
        this.saveSettings();
        this.updateUI();
    }
    
    /**
     * Subscribe to push notifications
     */
    async subscribeToPush() {
        if (!this.registration) {
            throw new Error('Service worker not registered');
        }
        
        // Request notification permission
        const permission = await Notification.requestPermission();
        
        if (permission !== 'granted') {
            throw new Error('Notification permission denied');
        }
        
        // Subscribe to push
        const subscription = await this.registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: this.urlBase64ToUint8Array(this.getVAPIDPublicKey())
        });
        
        this.subscription = subscription;
        
        // In production, send subscription to server
        console.log('Push subscription created:', subscription);
    }
    
    /**
     * Unsubscribe from push notifications
     */
    async unsubscribeFromPush() {
        if (this.subscription) {
            await this.subscription.unsubscribe();
            this.subscription = null;
        }
    }
    
    /**
     * Create a weather alert
     */
    async createAlert(type, severity, message, location) {
        const alert = {
            id: Date.now(),
            type,
            severity, // 'watch', 'warning', 'emergency'
            message,
            location,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.alertHistory.unshift(alert);
        await this.saveAlertHistory();
        
        // Show in-app notification
        this.showInAppAlert(alert);
        
        // Send push notification if enabled
        if (this.settings.pushEnabled) {
            if (!this.settings.severeOnly || severity === 'emergency') {
                await this.sendPushNotification(alert);
            }
        }
        
        // Update UI
        this.updateAlertsUI();
    }
    
    /**
     * Show in-app alert
     */
    showInAppAlert(alert) {
        const activeAlerts = document.getElementById('active-alerts');
        
        if (activeAlerts) {
            // Remove "no alerts" message if present
            const noAlerts = activeAlerts.querySelector('.no-alerts');
            if (noAlerts) {
                noAlerts.remove();
            }
            
            const alertElement = document.createElement('div');
            alertElement.className = `alert-item ${alert.severity}`;
            alertElement.innerHTML = `
                <div class="alert-header">
                    <span class="alert-title">${alert.type}</span>
                    <span class="alert-time">${new Date(alert.timestamp).toLocaleTimeString()}</span>
                </div>
                <div class="alert-message">${alert.message}</div>
            `;
            
            activeAlerts.insertBefore(alertElement, activeAlerts.firstChild);
        }
    }
    
    /**
     * Send push notification
     */
    async sendPushNotification(alert) {
        // In production, this would send via your push server
        // For now, we'll use the Notification API directly
        if (Notification.permission === 'granted') {
            const notification = new Notification(`MonsoonGuard: ${alert.type}`, {
                body: alert.message,
                icon: '/assets/icons/favicon.svg',
                badge: '/assets/icons/favicon.svg',
                tag: alert.id.toString(),
                requireInteraction: alert.severity === 'emergency',
                data: alert
            });
            
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        }
    }
    
    /**
     * Check weather conditions and create alerts if needed
     */
    async checkWeatherAlerts(weatherData, location) {
        if (!weatherData) return;
        
        const current = weatherData.current;
        const daily = weatherData.daily;
        
        // Check for extreme conditions
        if (current.precipitation > 50) {
            await this.createAlert(
                'Heavy Rainfall Warning',
                'emergency',
                `Extreme rainfall detected: ${current.precipitation}mm/h. Seek shelter immediately.`,
                location
            );
        } else if (current.precipitation > 30) {
            await this.createAlert(
                'Heavy Rainfall Watch',
                'warning',
                `Heavy rainfall: ${current.precipitation}mm/h. Exercise caution.`,
                location
            );
        }
        
        // Check wind conditions
        if (current.wind_speed_10m > 50) {
            await this.createAlert(
                'High Wind Warning',
                'warning',
                `Dangerous wind speeds: ${current.wind_speed_10m}km/h. Stay indoors.`,
                location
            );
        }
        
        // Check for thunderstorms
        if (current.weather_code >= 95) {
            await this.createAlert(
                'Thunderstorm Warning',
                'emergency',
                'Thunderstorm detected. Take shelter immediately.',
                location
            );
        }
        
        // Check daily accumulation
        if (daily.precipitation_sum[0] > 100) {
            await this.createAlert(
                'Flood Warning',
                'emergency',
                `Heavy rainfall expected today. Flood risk is extreme.`,
                location
            );
        }
    }
    
    /**
     * Update alerts UI
     */
    updateAlertsUI() {
        const activeAlerts = document.getElementById('active-alerts');
        const alertHistory = document.getElementById('alert-history');
        
        if (activeAlerts) {
            const unreadAlerts = this.alertHistory.filter(a => !a.read);
            
            if (unreadAlerts.length === 0) {
                activeAlerts.innerHTML = `
                    <div class="no-alerts">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                            <polyline points="22 4 12 14.01 9 11.01"/>
                        </svg>
                        <p>No active alerts for your location</p>
                    </div>
                `;
            } else {
                activeAlerts.innerHTML = unreadAlerts.map(alert => `
                    <div class="alert-item ${alert.severity}">
                        <div class="alert-header">
                            <span class="alert-title">${alert.type}</span>
                            <span class="alert-time">${new Date(alert.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div class="alert-message">${alert.message}</div>
                    </div>
                `).join('');
            }
        }
        
        if (alertHistory) {
            alertHistory.innerHTML = this.alertHistory.slice(0, 10).map(alert => `
                <div class="history-item">
                    <span class="alert-type">${alert.type}</span>
                    <span class="alert-date">${new Date(alert.timestamp).toLocaleDateString()}</span>
                </div>
            `).join('');
        }
    }
    
    /**
     * Update UI based on current state
     */
    updateUI() {
        const pushToggle = document.getElementById('push-toggle');
        if (pushToggle) {
            pushToggle.checked = this.settings.pushEnabled;
        }
        
        this.updateAlertsUI();
    }
    
    /**
     * Load settings from storage
     */
    async loadSettings() {
        try {
            const { StorageManager } = await import('./storage.js');
            const storage = new StorageManager();
            const settings = await storage.getAlertSettings();
            
            if (settings) {
                this.settings = { ...this.settings, ...settings };
            }
        } catch (error) {
            console.error('Error loading alert settings:', error);
        }
    }
    
    /**
     * Save settings to storage
     */
    async saveSettings() {
        try {
            const { StorageManager } = await import('./storage.js');
            const storage = new StorageManager();
            await storage.saveAlertSettings(this.settings);
        } catch (error) {
            console.error('Error saving alert settings:', error);
        }
    }
    
    /**
     * Load alert history from storage
     */
    async loadAlertHistory() {
        try {
            const { StorageManager } = await import('./storage.js');
            const storage = new StorageManager();
            const history = await storage.getAlertHistory();
            
            if (history) {
                this.alertHistory = history;
            }
        } catch (error) {
            console.error('Error loading alert history:', error);
        }
    }
    
    /**
     * Save alert history to storage
     */
    async saveAlertHistory() {
        try {
            const { StorageManager } = await import('./storage.js');
            const storage = new StorageManager();
            await storage.saveAlertHistory(this.alertHistory.slice(0, 50)); // Keep last 50 alerts
        } catch (error) {
            console.error('Error saving alert history:', error);
        }
    }
    
    /**
     * Clear alert history
     */
    async clearAlertHistory() {
        this.alertHistory = [];
        await this.saveAlertHistory();
        this.updateAlertsUI();
    }
    
    /**
     * Mark alert as read
     */
    markAsRead(alertId) {
        const alert = this.alertHistory.find(a => a.id === alertId);
        if (alert) {
            alert.read = true;
            this.saveAlertHistory();
            this.updateAlertsUI();
        }
    }
    
    /**
     * Get VAPID public key (replace with your actual key in production)
     */
    getVAPIDPublicKey() {
        // This is a sample VAPID key - replace with your own in production
        // Generate one at: https://web-push-codelab.glitch.me/
        return 'BClKuJ8lYP9-5hQJvRw7977QkXJBmVlOY4f4-3v1J8lYP95hQJvRw7977QkXJBmVlOY4f4';
    }
    
    /**
     * Convert URL base64 to Uint8Array
     */
    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        
        return outputArray;
    }
    
    /**
     * Show notification to user
     */
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'error' ? 'rgba(255, 71, 87, 0.9)' : 'rgba(46, 213, 115, 0.9)'};
            color: white;
            border-radius: 0.5rem;
            z-index: 1000;
            animation: slideDown 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

export default AlertsManager;
