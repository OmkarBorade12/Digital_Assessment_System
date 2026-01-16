/**
 * Cross-Tab Synchronization Utility
 * Uses BroadcastChannel API for real-time sync across browser tabs/windows
 * Works even in incognito mode within the same session
 */

class CrossTabSync {
    constructor(channelName = 'assessment-platform-sync') {
        this.channelName = channelName;
        this.channel = null;
        this.listeners = new Map();
        this.init();
    }

    init() {
        if ('BroadcastChannel' in window) {
            this.channel = new BroadcastChannel(this.channelName);
            this.channel.onmessage = (event) => {
                this.handleMessage(event.data);
            };
            console.log('✅ Cross-tab synchronization enabled');
        } else {
            console.warn('⚠️ BroadcastChannel not supported, using localStorage fallback');
            this.initLocalStorageFallback();
        }
    }

    initLocalStorageFallback() {
        // Fallback for browsers that don't support BroadcastChannel
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.startsWith(this.channelName)) {
                try {
                    const data = JSON.parse(event.newValue);
                    this.handleMessage(data);
                } catch (e) {
                    console.error('Error parsing storage event:', e);
                }
            }
        });
    }

    handleMessage(data) {
        const { type, payload } = data;
        const listeners = this.listeners.get(type);
        if (listeners) {
            listeners.forEach(callback => callback(payload));
        }
    }

    /**
     * Subscribe to a specific event type
     * @param {string} type - Event type to listen for
     * @param {function} callback - Callback function to execute
     */
    on(type, callback) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }
        this.listeners.get(type).add(callback);

        // Return unsubscribe function
        return () => {
            const listeners = this.listeners.get(type);
            if (listeners) {
                listeners.delete(callback);
            }
        };
    }

    /**
     * Broadcast a message to all tabs
     * @param {string} type - Event type
     * @param {any} payload - Data to send
     */
    broadcast(type, payload) {
        const message = { type, payload, timestamp: Date.now() };

        if (this.channel) {
            this.channel.postMessage(message);
        } else {
            // Fallback to localStorage
            const key = `${this.channelName}-${type}`;
            localStorage.setItem(key, JSON.stringify(message));
            // Clean up after a short delay
            setTimeout(() => localStorage.removeItem(key), 1000);
        }
    }

    /**
     * Close the channel
     */
    close() {
        if (this.channel) {
            this.channel.close();
        }
        this.listeners.clear();
    }
}

// Create singleton instance
const syncManager = new CrossTabSync();

// Export convenience functions
export const onSync = (type, callback) => syncManager.on(type, callback);
export const broadcast = (type, payload) => syncManager.broadcast(type, payload);
export const closeSync = () => syncManager.close();

export default syncManager;
