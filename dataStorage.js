/**
 * DataStorage Class - Robust Data Persistence with Error Handling
 * Handles localStorage operations with graceful degradation and error recovery
 * Requirements: 9.1, 9.2, 9.4, 9.5
 */
class DataStorage {
    constructor() {
        // Check localStorage availability
        this.isAvailable = this.checkLocalStorageAvailability();
        
        // In-memory fallback storage
        this.memoryStorage = {};
        
        // Error tracking
        this.errors = [];
        this.maxErrors = 10;
        
        // Storage keys
        this.keys = {
            PERFORMANCE_DATA: 'snakePerformanceData',
            AI_STATE: 'snakeAIState',
            HIGH_SCORE: 'snakeHighScore',
            SETTINGS: 'snakeSettings'
        };
        
        // Data version for migration support
        this.DATA_VERSION = '1.0';
        
        console.log(`💾 DataStorage initialized (localStorage ${this.isAvailable ? 'available' : 'unavailable - using memory fallback'})`);
    }

    /**
     * Check if localStorage is available and functional
     * @returns {boolean} True if localStorage is available
     */
    checkLocalStorageAvailability() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            this.logError('localStorage unavailable', error);
            return false;
        }
    }

    /**
     * Save data with error handling and validation
     * @param {string} key - Storage key
     * @param {*} data - Data to save
     * @returns {boolean} True if save was successful
     */
    save(key, data) {
        try {
            // Validate data
            if (data === undefined) {
                throw new Error('Cannot save undefined data');
            }

            // Prepare data with metadata
            const dataToSave = {
                data: data,
                version: this.DATA_VERSION,
                timestamp: Date.now()
            };

            // Serialize data
            const serialized = JSON.stringify(dataToSave);

            // Check data size (localStorage has ~5-10MB limit)
            const sizeInBytes = new Blob([serialized]).size;
            const sizeInMB = sizeInBytes / (1024 * 1024);
            
            if (sizeInMB > 4) {
                console.warn(`⚠️ Data size (${sizeInMB.toFixed(2)}MB) approaching localStorage limit`);
            }

            // Save to localStorage or memory fallback
            if (this.isAvailable) {
                localStorage.setItem(key, serialized);
            } else {
                this.memoryStorage[key] = serialized;
            }

            return true;

        } catch (error) {
            this.logError(`Failed to save data for key: ${key}`, error);
            
            // Try memory fallback if localStorage failed
            if (this.isAvailable) {
                try {
                    this.memoryStorage[key] = JSON.stringify({
                        data: data,
                        version: this.DATA_VERSION,
                        timestamp: Date.now()
                    });
                    console.log(`💾 Saved to memory fallback for key: ${key}`);
                    return true;
                } catch (fallbackError) {
                    this.logError(`Memory fallback also failed for key: ${key}`, fallbackError);
                }
            }
            
            return false;
        }
    }

    /**
     * Load data with error handling and corruption recovery
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if load fails
     * @returns {*} Loaded data or default value
     */
    load(key, defaultValue = null) {
        try {
            // Try to load from localStorage or memory fallback
            let serialized;
            
            if (this.isAvailable) {
                serialized = localStorage.getItem(key);
            } else {
                serialized = this.memoryStorage[key];
            }

            // Return default if no data found
            if (!serialized) {
                return defaultValue;
            }

            // Parse data
            const parsed = JSON.parse(serialized);

            // Validate data structure
            if (!this.validateDataStructure(parsed)) {
                throw new Error('Invalid data structure');
            }

            // Check version compatibility
            if (parsed.version !== this.DATA_VERSION) {
                console.warn(`⚠️ Data version mismatch: ${parsed.version} vs ${this.DATA_VERSION}`);
                // Could implement migration logic here
            }

            // Return the actual data
            return parsed.data;

        } catch (error) {
            this.logError(`Failed to load data for key: ${key}`, error);
            
            // Try to recover from corrupted data
            const recovered = this.attemptDataRecovery(key);
            if (recovered !== null) {
                console.log(`✅ Recovered data for key: ${key}`);
                return recovered;
            }
            
            // Return default value if recovery failed
            return defaultValue;
        }
    }

    /**
     * Validate data structure
     * @param {Object} data - Data to validate
     * @returns {boolean} True if valid
     */
    validateDataStructure(data) {
        if (!data || typeof data !== 'object') {
            return false;
        }

        // Check required fields
        if (!data.hasOwnProperty('data') || 
            !data.hasOwnProperty('version') || 
            !data.hasOwnProperty('timestamp')) {
            return false;
        }

        // Validate timestamp
        if (typeof data.timestamp !== 'number' || data.timestamp <= 0) {
            return false;
        }

        return true;
    }

    /**
     * Attempt to recover corrupted data
     * @param {string} key - Storage key
     * @returns {*} Recovered data or null
     */
    attemptDataRecovery(key) {
        try {
            // Try to get raw data
            let rawData;
            
            if (this.isAvailable) {
                rawData = localStorage.getItem(key);
            } else {
                rawData = this.memoryStorage[key];
            }

            if (!rawData) {
                return null;
            }

            // Try to parse as plain JSON (old format)
            try {
                const plainData = JSON.parse(rawData);
                
                // If it's already in the correct format, return it
                if (plainData.data !== undefined) {
                    return plainData.data;
                }
                
                // Otherwise, return the plain data
                return plainData;
            } catch (parseError) {
                // Data is completely corrupted
                console.error('❌ Data is completely corrupted and cannot be recovered');
                
                // Clear corrupted data
                this.remove(key);
                
                return null;
            }

        } catch (error) {
            this.logError(`Data recovery failed for key: ${key}`, error);
            return null;
        }
    }

    /**
     * Remove data from storage
     * @param {string} key - Storage key
     * @returns {boolean} True if removal was successful
     */
    remove(key) {
        try {
            if (this.isAvailable) {
                localStorage.removeItem(key);
            } else {
                delete this.memoryStorage[key];
            }
            return true;
        } catch (error) {
            this.logError(`Failed to remove data for key: ${key}`, error);
            return false;
        }
    }

    /**
     * Clear all game data
     * @returns {boolean} True if clear was successful
     */
    clearAll() {
        try {
            const keys = Object.values(this.keys);
            
            for (const key of keys) {
                this.remove(key);
            }
            
            console.log('💾 All game data cleared');
            return true;
        } catch (error) {
            this.logError('Failed to clear all data', error);
            return false;
        }
    }

    /**
     * Get storage statistics
     * @returns {Object} Storage statistics
     */
    getStorageStats() {
        const stats = {
            isAvailable: this.isAvailable,
            storageType: this.isAvailable ? 'localStorage' : 'memory',
            keys: [],
            totalSize: 0,
            errors: this.errors.length
        };

        try {
            const keys = Object.values(this.keys);
            
            for (const key of keys) {
                let data;
                
                if (this.isAvailable) {
                    data = localStorage.getItem(key);
                } else {
                    data = this.memoryStorage[key];
                }

                if (data) {
                    const size = new Blob([data]).size;
                    stats.keys.push({
                        key: key,
                        size: size,
                        sizeKB: (size / 1024).toFixed(2)
                    });
                    stats.totalSize += size;
                }
            }

            stats.totalSizeKB = (stats.totalSize / 1024).toFixed(2);
            stats.totalSizeMB = (stats.totalSize / (1024 * 1024)).toFixed(2);

        } catch (error) {
            this.logError('Failed to get storage stats', error);
        }

        return stats;
    }

    /**
     * Log error with tracking
     * @param {string} message - Error message
     * @param {Error} error - Error object
     */
    logError(message, error) {
        const errorEntry = {
            message: message,
            error: error.message || error.toString(),
            timestamp: Date.now()
        };

        this.errors.push(errorEntry);

        // Keep only recent errors
        if (this.errors.length > this.maxErrors) {
            this.errors.shift();
        }

        console.error(`💾 ${message}:`, error);
    }

    /**
     * Get recent errors
     * @returns {Array} Array of recent errors
     */
    getErrors() {
        return [...this.errors];
    }

    /**
     * Check if storage is healthy
     * @returns {boolean} True if storage is functioning properly
     */
    isHealthy() {
        // Check if we have too many recent errors
        const recentErrors = this.errors.filter(e => 
            Date.now() - e.timestamp < 60000 // Last minute
        );

        if (recentErrors.length > 5) {
            return false;
        }

        // Try a test write
        try {
            const testKey = '__health_check__';
            const testData = { test: true };
            
            this.save(testKey, testData);
            const loaded = this.load(testKey);
            this.remove(testKey);
            
            return loaded !== null && loaded.test === true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Export all data for backup
     * @returns {Object} All stored data
     */
    exportData() {
        const exportData = {
            version: this.DATA_VERSION,
            timestamp: Date.now(),
            data: {}
        };

        try {
            const keys = Object.values(this.keys);
            
            for (const key of keys) {
                const data = this.load(key);
                if (data !== null) {
                    exportData.data[key] = data;
                }
            }

            return exportData;
        } catch (error) {
            this.logError('Failed to export data', error);
            return null;
        }
    }

    /**
     * Import data from backup
     * @param {Object} importData - Data to import
     * @returns {boolean} True if import was successful
     */
    importData(importData) {
        try {
            if (!importData || !importData.data) {
                throw new Error('Invalid import data');
            }

            let successCount = 0;
            let failCount = 0;

            for (const [key, data] of Object.entries(importData.data)) {
                if (this.save(key, data)) {
                    successCount++;
                } else {
                    failCount++;
                }
            }

            console.log(`💾 Import complete: ${successCount} succeeded, ${failCount} failed`);
            return failCount === 0;

        } catch (error) {
            this.logError('Failed to import data', error);
            return false;
        }
    }
}

// Create global instance
window.dataStorage = new DataStorage();
