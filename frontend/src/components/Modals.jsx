import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X, AlertTriangle } from 'lucide-react';

/**
 * Custom Alert Modal Component
 * Replaces browser's alert() with a styled modal
 */
export const AlertModal = ({ isOpen, onClose, title, message, type = 'info' }) => {
    const icons = {
        success: { Icon: CheckCircle, color: '#4caf50', bg: '#e8f5e9' },
        error: { Icon: AlertCircle, color: '#f44336', bg: '#ffebee' },
        warning: { Icon: AlertTriangle, color: '#ff9800', bg: '#fff3e0' },
        info: { Icon: Info, color: '#2196f3', bg: '#e3f2fd' }
    };

    const { Icon, color, bg } = icons[type] || icons.info;

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10000,
                        padding: '1rem'
                    }}
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="card"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            maxWidth: '450px',
                            width: '100%',
                            position: 'relative',
                            padding: '2rem'
                        }}
                    >
                        <button
                            onClick={onClose}
                            style={{
                                position: 'absolute',
                                top: '1rem',
                                right: '1rem',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#999',
                                padding: '0.5rem'
                            }}
                        >
                            <X size={20} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <Icon size={24} color={color} />
                            </div>
                            <div style={{ flex: 1 }}>
                                {title && (
                                    <h3 style={{
                                        margin: '0 0 0.5rem 0',
                                        fontSize: '1.25rem',
                                        fontWeight: 600,
                                        color: '#1a237e'
                                    }}>
                                        {title}
                                    </h3>
                                )}
                                <p style={{
                                    margin: 0,
                                    color: '#555',
                                    lineHeight: 1.6,
                                    fontSize: '1rem'
                                }}>
                                    {message}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                onClick={onClose}
                                className="btn btn-primary"
                                style={{ minWidth: '100px' }}
                            >
                                OK
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

/**
 * Custom Confirm Modal Component
 * Replaces browser's confirm() with a styled modal
 */
export const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'warning' }) => {
    const icons = {
        danger: { Icon: AlertCircle, color: '#f44336', bg: '#ffebee' },
        warning: { Icon: AlertTriangle, color: '#ff9800', bg: '#fff3e0' },
        info: { Icon: Info, color: '#2196f3', bg: '#e3f2fd' }
    };

    const { Icon, color, bg } = icons[type] || icons.warning;

    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10000,
                        padding: '1rem'
                    }}
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="card"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            maxWidth: '500px',
                            width: '100%',
                            position: 'relative',
                            padding: '2rem'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <Icon size={24} color={color} />
                            </div>
                            <div style={{ flex: 1 }}>
                                {title && (
                                    <h3 style={{
                                        margin: '0 0 0.5rem 0',
                                        fontSize: '1.25rem',
                                        fontWeight: 600,
                                        color: '#1a237e'
                                    }}>
                                        {title}
                                    </h3>
                                )}
                                <p style={{
                                    margin: 0,
                                    color: '#555',
                                    lineHeight: 1.6,
                                    fontSize: '1rem'
                                }}>
                                    {message}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button
                                onClick={onClose}
                                className="btn"
                                style={{ background: '#f5f5f5', minWidth: '100px' }}
                            >
                                {cancelText}
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="btn"
                                style={{
                                    background: type === 'danger' ? '#f44336' : '#1a237e',
                                    color: 'white',
                                    minWidth: '100px'
                                }}
                            >
                                {confirmText}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

/**
 * Snackbar Component for quick notifications
 */
export const Snackbar = ({ isOpen, message, type = 'success', duration = 3000, onClose }) => {
    React.useEffect(() => {
        if (isOpen && duration > 0) {
            const timer = setTimeout(onClose, duration);
            return () => clearTimeout(timer);
        }
    }, [isOpen, duration, onClose]);

    const styles = {
        success: { bg: '#4caf50', icon: CheckCircle },
        error: { bg: '#f44336', icon: AlertCircle },
        warning: { bg: '#ff9800', icon: AlertTriangle },
        info: { bg: '#2196f3', icon: Info }
    };

    const { bg, icon: Icon } = styles[type] || styles.success;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    transition={{ duration: 0.3 }}
                    style={{
                        position: 'fixed',
                        bottom: '2rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: bg,
                        color: 'white',
                        padding: '1rem 1.5rem',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        zIndex: 10000,
                        minWidth: '300px',
                        maxWidth: '500px'
                    }}
                >
                    <Icon size={20} />
                    <span style={{ flex: 1, fontSize: '0.95rem', fontWeight: 500 }}>{message}</span>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'white',
                            cursor: 'pointer',
                            padding: '0.25rem',
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <X size={18} />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
