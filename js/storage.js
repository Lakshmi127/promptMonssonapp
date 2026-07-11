/**
 * MonsoonGuard AI - Storage Manager
 * Handles IndexedDB for offline-first data storage
 */

class StorageManager {
    constructor() {
        this.dbName = 'MonsoonGuardDB';
        this.dbVersion = 1;
        this.db = null;
    }
    
    /**
     * Initialize IndexedDB
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => {
                reject(new Error('Failed to open database'));
            };
            
            request.onsuccess = (event) => {
                this.db = event.target.result;
                resolve(this.db);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create profile store
                if (!db.objectStoreNames.contains('profile')) {
                    const profileStore = db.createObjectStore('profile', { keyPath: 'id' });
                    profileStore.createIndex('name', 'name', { unique: false });
                }
                
                // Create checklists store
                if (!db.objectStoreNames.contains('checklists')) {
                    const checklistsStore = db.createObjectStore('checklists', { keyPath: 'id' });
                    checklistsStore.createIndex('category', 'category', { unique: false });
                    checklistsStore.createIndex('completed', 'completed', { unique: false });
                }
                
                // Create alert settings store
                if (!db.objectStoreNames.contains('alertSettings')) {
                    db.createObjectStore('alertSettings', { keyPath: 'id' });
                }
                
                // Create alert history store
                if (!db.objectStoreNames.contains('alertHistory')) {
                    const alertHistoryStore = db.createObjectStore('alertHistory', { keyPath: 'id' });
                    alertHistoryStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
                
                // Create locations store
                if (!db.objectStoreNames.contains('locations')) {
                    const locationsStore = db.createObjectStore('locations', { keyPath: 'id' });
                    locationsStore.createIndex('name', 'name', { unique: false });
                }
                
                // Create cache store for API responses
                if (!db.objectStoreNames.contains('cache')) {
                    const cacheStore = db.createObjectStore('cache', { keyPath: 'key' });
                    cacheStore.createIndex('expiry', 'expiry', { unique: false });
                }
            };
        });
    }
    
    /**
     * Get database instance
     */
    async getDB() {
        if (!this.db) {
            await this.init();
        }
        return this.db;
    }
    
    // ============================================
    // Profile Operations
    // ============================================
    
    /**
     * Save user profile
     */
    async saveProfile(profile) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['profile'], 'readwrite');
            const store = transaction.objectStore('profile');
            
            const profileData = {
                id: 'user-profile',
                ...profile,
                updatedAt: new Date().toISOString()
            };
            
            const request = store.put(profileData);
            
            request.onsuccess = () => resolve(profileData);
            request.onerror = () => reject(new Error('Failed to save profile'));
        });
    }
    
    /**
     * Get user profile
     */
    async getProfile() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['profile'], 'readonly');
            const store = transaction.objectStore('profile');
            const request = store.get('user-profile');
            
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(new Error('Failed to get profile'));
        });
    }
    
    /**
     * Delete user profile
     */
    async deleteProfile() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['profile'], 'readwrite');
            const store = transaction.objectStore('profile');
            const request = store.delete('user-profile');
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to delete profile'));
        });
    }
    
    // ============================================
    // Checklist Operations
    // ============================================
    
    /**
     * Save checklist item
     */
    async saveChecklistItem(item) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['checklists'], 'readwrite');
            const store = transaction.objectStore('checklists');
            
            const itemData = {
                id: item.id || `${item.category}-${Date.now()}`,
                ...item,
                updatedAt: new Date().toISOString()
            };
            
            const request = store.put(itemData);
            
            request.onsuccess = () => resolve(itemData);
            request.onerror = () => reject(new Error('Failed to save checklist item'));
        });
    }
    
    /**
     * Get checklist items by category
     */
    async getChecklistItems(category) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['checklists'], 'readonly');
            const store = transaction.objectStore('checklists');
            const index = store.index('category');
            const request = index.getAll(category);
            
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(new Error('Failed to get checklist items'));
        });
    }
    
    /**
     * Get all checklist items
     */
    async getAllChecklistItems() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['checklists'], 'readonly');
            const store = transaction.objectStore('checklists');
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(new Error('Failed to get all checklist items'));
        });
    }
    
    /**
     * Delete checklist item
     */
    async deleteChecklistItem(id) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['checklists'], 'readwrite');
            const store = transaction.objectStore('checklists');
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to delete checklist item'));
        });
    }
    
    /**
     * Clear all checklist items
     */
    async clearChecklistItems() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['checklists'], 'readwrite');
            const store = transaction.objectStore('checklists');
            const request = store.clear();
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to clear checklist items'));
        });
    }
    
    // ============================================
    // Alert Settings Operations
    // ============================================
    
    /**
     * Save alert settings
     */
    async saveAlertSettings(settings) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['alertSettings'], 'readwrite');
            const store = transaction.objectStore('alertSettings');
            
            const settingsData = {
                id: 'alert-settings',
                ...settings,
                updatedAt: new Date().toISOString()
            };
            
            const request = store.put(settingsData);
            
            request.onsuccess = () => resolve(settingsData);
            request.onerror = () => reject(new Error('Failed to save alert settings'));
        });
    }
    
    /**
     * Get alert settings
     */
    async getAlertSettings() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['alertSettings'], 'readonly');
            const store = transaction.objectStore('alertSettings');
            const request = store.get('alert-settings');
            
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(new Error('Failed to get alert settings'));
        });
    }
    
    // ============================================
    // Alert History Operations
    // ============================================
    
    /**
     * Save alert history
     */
    async saveAlertHistory(alerts) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['alertHistory'], 'readwrite');
            const store = transaction.objectStore('alertHistory');
            
            // Clear existing and add new
            const clearRequest = store.clear();
            
            clearRequest.onsuccess = () => {
                alerts.forEach(alert => {
                    store.put(alert);
                });
                resolve(alerts);
            };
            
            clearRequest.onerror = () => reject(new Error('Failed to save alert history'));
        });
    }
    
    /**
     * Get alert history
     */
    async getAlertHistory() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['alertHistory'], 'readonly');
            const store = transaction.objectStore('alertHistory');
            const index = store.index('timestamp');
            const request = index.openCursor(null, 'prev');
            
            const results = [];
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    results.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(results);
                }
            };
            
            request.onerror = () => reject(new Error('Failed to get alert history'));
        });
    }
    
    // ============================================
    // Saved Locations Operations
    // ============================================
    
    /**
     * Save location
     */
    async saveLocation(location) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['locations'], 'readwrite');
            const store = transaction.objectStore('locations');
            
            const locationData = {
                id: location.id || `location-${Date.now()}`,
                ...location,
                savedAt: new Date().toISOString()
            };
            
            const request = store.put(locationData);
            
            request.onsuccess = () => resolve(locationData);
            request.onerror = () => reject(new Error('Failed to save location'));
        });
    }
    
    /**
     * Get all saved locations
     */
    async getSavedLocations() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['locations'], 'readonly');
            const store = transaction.objectStore('locations');
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(new Error('Failed to get saved locations'));
        });
    }
    
    /**
     * Delete location
     */
    async deleteLocation(id) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['locations'], 'readwrite');
            const store = transaction.objectStore('locations');
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to delete location'));
        });
    }
    
    // ============================================
    // Cache Operations
    // ============================================
    
    /**
     * Cache API response
     */
    async cacheResponse(key, data, ttl = 600000) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['cache'], 'readwrite');
            const store = transaction.objectStore('cache');
            
            const cacheData = {
                key,
                data,
                expiry: Date.now() + ttl,
                cachedAt: new Date().toISOString()
            };
            
            const request = store.put(cacheData);
            
            request.onsuccess = () => resolve(cacheData);
            request.onerror = () => reject(new Error('Failed to cache response'));
        });
    }
    
    /**
     * Get cached response
     */
    async getCachedResponse(key) {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['cache'], 'readonly');
            const store = transaction.objectStore('cache');
            const request = store.get(key);
            
            request.onsuccess = () => {
                const cached = request.result;
                if (cached && cached.expiry > Date.now()) {
                    resolve(cached.data);
                } else {
                    resolve(null);
                }
            };
            request.onerror = () => reject(new Error('Failed to get cached response'));
        });
    }
    
    /**
     * Clear expired cache entries
     */
    async clearExpiredCache() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['cache'], 'readwrite');
            const store = transaction.objectStore('cache');
            const index = store.index('expiry');
            const request = index.openCursor(IDBKeyRange.upperBound(Date.now()));
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                } else {
                    resolve();
                }
            };
            
            request.onerror = () => reject(new Error('Failed to clear expired cache'));
        });
    }
    
    /**
     * Clear all cache
     */
    async clearCache() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['cache'], 'readwrite');
            const store = transaction.objectStore('cache');
            const request = store.clear();
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to clear cache'));
        });
    }
    
    // ============================================
    // Utility Operations
    // ============================================
    
    /**
     * Clear all data (for logout/reset)
     */
    async clearAllData() {
        const db = await this.getDB();
        
        return new Promise((resolve, reject) => {
            const stores = ['profile', 'checklists', 'alertSettings', 'alertHistory', 'locations', 'cache'];
            let completed = 0;
            
            stores.forEach(storeName => {
                const transaction = db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.clear();
                
                request.onsuccess = () => {
                    completed++;
                    if (completed === stores.length) {
                        resolve();
                    }
                };
                
                request.onerror = () => reject(new Error(`Failed to clear ${storeName}`));
            });
        });
    }
    
    /**
     * Export all data as JSON
     */
    async exportData() {
        const db = await this.getDB();
        
        const exportData = {
            profile: await this.getProfile(),
            checklists: await this.getAllChecklistItems(),
            alertSettings: await this.getAlertSettings(),
            alertHistory: await this.getAlertHistory(),
            locations: await this.getSavedLocations(),
            exportedAt: new Date().toISOString()
        };
        
        return exportData;
    }
    
    /**
     * Import data from JSON
     */
    async importData(data) {
        const db = await this.getDB();
        
        if (data.profile) {
            await this.saveProfile(data.profile);
        }
        
        if (data.checklists && Array.isArray(data.checklists)) {
            for (const item of data.checklists) {
                await this.saveChecklistItem(item);
            }
        }
        
        if (data.alertSettings) {
            await this.saveAlertSettings(data.alertSettings);
        }
        
        if (data.alertHistory && Array.isArray(data.alertHistory)) {
            await this.saveAlertHistory(data.alertHistory);
        }
        
        if (data.locations && Array.isArray(data.locations)) {
            for (const location of data.locations) {
                await this.saveLocation(location);
            }
        }
    }
}

export default StorageManager;
