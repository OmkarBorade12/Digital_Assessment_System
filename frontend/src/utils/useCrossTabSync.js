import { useEffect, useCallback } from 'react';
import { onSync } from './crossTabSync';

/**
 * React hook for cross-tab synchronization
 * Automatically re-renders component when data changes in other tabs
 * 
 * @param {string} eventType - Type of event to listen for
 * @param {function} callback - Callback function to execute when event occurs
 * @param {array} dependencies - Dependencies array for the callback
 */
export const useCrossTabSync = (eventType, callback, dependencies = []) => {
    const memoizedCallback = useCallback(callback, dependencies);

    useEffect(() => {
        const unsubscribe = onSync(eventType, memoizedCallback);
        return () => unsubscribe();
    }, [eventType, memoizedCallback]);
};

/**
 * Hook to listen for multiple sync events
 * @param {object} eventHandlers - Object mapping event types to handlers
 */
export const useMultipleSync = (eventHandlers) => {
    useEffect(() => {
        const unsubscribers = Object.entries(eventHandlers).map(([type, handler]) => {
            return onSync(type, handler);
        });

        return () => {
            unsubscribers.forEach(unsub => unsub());
        };
    }, [eventHandlers]);
};

/**
 * Hook to force component refresh when any data changes
 * @param {function} refreshCallback - Function to call on any data change
 */
export const useDataSync = (refreshCallback) => {
    useEffect(() => {
        const events = [
            'user-updated',
            'user-deleted',
            'exam-updated',
            'question-updated',
            'result-saved',
            'class-updated'
        ];

        const unsubscribers = events.map(event =>
            onSync(event, refreshCallback)
        );

        return () => {
            unsubscribers.forEach(unsub => unsub());
        };
    }, [refreshCallback]);
};
