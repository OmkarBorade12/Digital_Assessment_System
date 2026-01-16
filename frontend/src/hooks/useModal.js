import { useState, useCallback } from 'react';

/**
 * Custom hook for managing modals and snackbars
 * Provides easy-to-use functions to replace alert() and confirm()
 */
export const useModal = () => {
    const [alertState, setAlertState] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'info'
    });

    const [confirmState, setConfirmState] = useState({
        isOpen: false,
        title: '',
        message: '',
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        type: 'warning',
        onConfirm: () => { }
    });

    const [snackbarState, setSnackbarState] = useState({
        isOpen: false,
        message: '',
        type: 'success',
        duration: 3000
    });

    // Show alert modal
    const showAlert = useCallback((message, title = '', type = 'info') => {
        setAlertState({
            isOpen: true,
            title,
            message,
            type
        });
    }, []);

    // Close alert modal
    const closeAlert = useCallback(() => {
        setAlertState(prev => ({ ...prev, isOpen: false }));
    }, []);

    // Show confirm modal and return a promise
    const showConfirm = useCallback((message, options = {}) => {
        return new Promise((resolve) => {
            setConfirmState({
                isOpen: true,
                title: options.title || 'Confirm Action',
                message,
                confirmText: options.confirmText || 'Confirm',
                cancelText: options.cancelText || 'Cancel',
                type: options.type || 'warning',
                onConfirm: () => resolve(true)
            });
        });
    }, []);

    // Close confirm modal (resolves to false)
    const closeConfirm = useCallback(() => {
        setConfirmState(prev => ({ ...prev, isOpen: false }));
    }, []);

    // Show snackbar
    const showSnackbar = useCallback((message, type = 'success', duration = 3000) => {
        setSnackbarState({
            isOpen: true,
            message,
            type,
            duration
        });
    }, []);

    // Close snackbar
    const closeSnackbar = useCallback(() => {
        setSnackbarState(prev => ({ ...prev, isOpen: false }));
    }, []);

    return {
        // Alert
        alertState,
        showAlert,
        closeAlert,

        // Confirm
        confirmState,
        showConfirm,
        closeConfirm,

        // Snackbar
        snackbarState,
        showSnackbar,
        closeSnackbar
    };
};
