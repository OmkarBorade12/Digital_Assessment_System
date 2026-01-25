import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, UserPlus, CheckCircle, Clock, XCircle, LogOut } from 'lucide-react';
import { getClasses, enrollInClass, leaveClass } from '../../services/apiService';
import { ConfirmModal, Snackbar } from '../../components/Modals';
import { useModal } from '../../hooks/useModal';

const StudentClasses = () => {
    const [availableClasses, setAvailableClasses] = useState([]);
    const [myClasses, setMyClasses] = useState([]);
    const [myEnrollments, setMyEnrollments] = useState([]);
    const [activeTab, setActiveTab] = useState('available'); // Default to available to show classes immediately

    const { confirmState, showConfirm, closeConfirm, snackbarState, showSnackbar, closeSnackbar } = useModal();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const userStr = localStorage.getItem("user");
            const user = userStr ? JSON.parse(userStr) : null;
            const userId = user?.id;

            const response = await getClasses();
            const allClasses = response.data;

            const enrolled = [];
            const pending = [];
            const available = [];

            if (userId) {
                allClasses.forEach(cls => {
                    const studentRecord = cls.students?.find(s => s.id === userId);
                    if (studentRecord) {
                        // Check status in student_classes join table
                        const status = studentRecord.student_classes?.status || 'pending';
                        if (status === 'active' || status === 'approved') {
                            enrolled.push(cls);
                        } else if (status === 'pending') {
                            cls.enrollmentStatus = status;
                            cls.enrollmentDate = studentRecord.student_classes?.createdAt || new Date();
                            pending.push(cls);
                        } else {
                            // Rejected or inactive
                            available.push(cls);
                        }
                    } else {
                        available.push(cls);
                    }
                });
            } else {
                // If no user ID found, just show all as available (or handle error)
                available.push(...allClasses);
            }

            setAvailableClasses(available);
            setMyClasses(enrolled);

            const pendingMapped = pending.map(cls => ({
                id: cls.id,
                className: cls.name,
                enrolledAt: cls.enrollmentDate,
                status: cls.enrollmentStatus
            }));
            setMyEnrollments(pendingMapped);

        } catch (error) {
            console.error("Failed to load classes", error);
        }
    };

    const handleEnroll = async (classItem) => {
        try {
            await enrollInClass(classItem.id);
            loadData();
            showSnackbar('Enrollment request submitted successfully!', 'success');
        } catch (error) {
            console.error("Enrollment failed", error);
            showSnackbar('Failed to submit enrollment request.', 'error');
        }
    };

    const handleExitClass = async (classItem) => {
        const confirmed = await showConfirm(
            `Are you sure you want to leave "${classItem.name}"? You will need to re-enroll if you want to join again.`,
            {
                title: 'Leave Class?',
                confirmText: 'Leave Class',
                cancelText: 'Cancel',
                type: 'danger'
            }
        );

        if (!confirmed) return;

        try {
            await leaveClass(classItem.id);
            loadData();
            showSnackbar('Left class successfully', 'success');
        } catch (error) {
            console.error("Failed to leave class", error);
            showSnackbar('Failed to leave class.', 'error');
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: { bg: '#fff3e0', color: '#e65100', icon: Clock },
            approved: { bg: '#e8f5e9', color: '#2e7d32', icon: CheckCircle },
            active: { bg: '#e8f5e9', color: '#2e7d32', icon: CheckCircle },
            rejected: { bg: '#ffebee', color: '#c62828', icon: XCircle }
        };

        const style = styles[status] || styles.pending;
        const Icon = style.icon;

        return (
            <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.25rem 0.75rem',
                background: style.bg,
                color: style.color,
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: '500'
            }}>
                <Icon size={14} />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    return (
        <div>
            <h2 style={{ color: '#1a237e', marginBottom: '2rem' }}>My Classes</h2>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                borderBottom: '2px solid #e0e0e0'
            }}>
                <button
                    onClick={() => setActiveTab('my-classes')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: activeTab === 'my-classes' ? '#1a237e' : '#666',
                        borderBottom: activeTab === 'my-classes' ? '3px solid #1a237e' : 'none',
                        marginBottom: '-2px'
                    }}
                >
                    My Classes ({myClasses.length})
                </button>
                <button
                    onClick={() => setActiveTab('available')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: activeTab === 'available' ? '#1a237e' : '#666',
                        borderBottom: activeTab === 'available' ? '3px solid #1a237e' : 'none',
                        marginBottom: '-2px'
                    }}
                >
                    Available Classes ({availableClasses.length})
                </button>
                <button
                    onClick={() => setActiveTab('enrollments')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: activeTab === 'enrollments' ? '#1a237e' : '#666',
                        borderBottom: activeTab === 'enrollments' ? '3px solid #1a237e' : 'none',
                        marginBottom: '-2px'
                    }}
                >
                    My Enrollments ({myEnrollments.length})
                </button>
            </div>

            {/* My Classes Tab */}
            {activeTab === 'my-classes' && (
                <div>
                    {myClasses.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>You haven't enrolled in any classes yet.</p>
                            <p style={{ fontSize: '0.9rem' }}>Enroll in a class from the "Available Classes" tab.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                            {myClasses.map((classItem) => (
                                <motion.div
                                    key={classItem.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="card"
                                    style={{
                                        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                                        border: '1px solid #e0e0e0'
                                    }}
                                >
                                    <div style={{
                                        background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)',
                                        color: 'white',
                                        padding: '1.5rem',
                                        borderRadius: '8px 8px 0 0',
                                        marginBottom: '1rem'
                                    }}>
                                        <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>{classItem.name}</h3>
                                        <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>{classItem.description}</p>
                                    </div>

                                    <div style={{ padding: '0 1.5rem 1.5rem' }}>
                                        <div style={{ marginBottom: '1rem' }}>
                                            <div style={{
                                                color: '#1a237e',
                                                fontWeight: '500',
                                                marginBottom: '0.5rem',
                                                fontSize: '0.9rem'
                                            }}>
                                                Subjects:
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {(classItem.subject ? classItem.subject.split(',') : (classItem.subjects || [])).map(s => s.trim()).filter(Boolean).map((subject, idx) => (
                                                    <span
                                                        key={idx}
                                                        style={{
                                                            background: '#e3f2fd',
                                                            color: '#0d47a1',
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: '12px',
                                                            fontSize: '0.85rem',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        {subject}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-around',
                                            paddingTop: '1rem',
                                            borderTop: '1px solid #e0e0e0',
                                            marginBottom: '1rem'
                                        }}>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1a237e' }}>
                                                    {classItem.teachers ? classItem.teachers.length : 0}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>Teachers</div>
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#d4af37' }}>
                                                    {classItem.students ? classItem.students.length : 0}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>Students</div>
                                            </div>
                                        </div>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => handleExitClass(classItem)}
                                            style={{
                                                width: '100%',
                                                background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)',
                                                color: 'white',
                                                border: 'none',
                                                padding: '0.75rem',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '0.5rem',
                                                fontSize: '0.95rem',
                                                fontWeight: '500',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <LogOut size={18} />
                                            Exit Class
                                        </motion.button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Available Classes Tab */}
            {activeTab === 'available' && (
                <div>
                    {availableClasses.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>No available classes to enroll at the moment.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                            {availableClasses.map((classItem) => (
                                <motion.div
                                    key={classItem.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="card"
                                    style={{
                                        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                                        border: '1px solid #e0e0e0'
                                    }}
                                >
                                    <h3 style={{ color: '#1a237e', marginBottom: '0.5rem' }}>{classItem.name}</h3>
                                    <p style={{ color: '#666', marginBottom: '1rem', fontSize: '0.9rem' }}>
                                        {classItem.description}
                                    </p>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{
                                            color: '#1a237e',
                                            fontWeight: '500',
                                            marginBottom: '0.5rem',
                                            fontSize: '0.9rem'
                                        }}>
                                            Subjects:
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                            {(classItem.subject ? classItem.subject.split(',') : (classItem.subjects || [])).map(s => s.trim()).filter(Boolean).map((subject, idx) => (
                                                <span
                                                    key={idx}
                                                    style={{
                                                        background: '#e3f2fd',
                                                        color: '#0d47a1',
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '12px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: '500'
                                                    }}
                                                >
                                                    {subject}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleEnroll(classItem)}
                                        style={{
                                            width: '100%',
                                            background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)',
                                            color: 'white',
                                            border: 'none',
                                            padding: '0.75rem',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem',
                                            fontSize: '1rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        <UserPlus size={18} />
                                        Enroll Now
                                    </motion.button>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* My Enrollments Tab */}
            {activeTab === 'enrollments' && (
                <div>
                    {myEnrollments.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <Clock size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>You haven't made any enrollment requests yet.</p>
                        </div>
                    ) : (
                        <div className="card">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #e0e0e0' }}>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Class</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Enrolled On</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myEnrollments.map((enrollment) => (
                                        <motion.tr
                                            key={enrollment.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            style={{ borderBottom: '1px solid #f5f5f5' }}
                                        >
                                            <td style={{ padding: '1rem', fontWeight: '500', color: '#333' }}>
                                                {enrollment.className}
                                            </td>
                                            <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                                                {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                {getStatusBadge(enrollment.status)}
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            <ConfirmModal
                isOpen={confirmState.isOpen}
                onClose={closeConfirm}
                onConfirm={confirmState.onConfirm}
                title={confirmState.title}
                message={confirmState.message}
                confirmText={confirmState.confirmText}
                cancelText={confirmState.cancelText}
                type={confirmState.type}
            />

            <Snackbar
                isOpen={snackbarState.isOpen}
                message={snackbarState.message}
                type={snackbarState.type}
                duration={snackbarState.duration}
                onClose={closeSnackbar}
            />
        </div>
    );
};

export default StudentClasses;
