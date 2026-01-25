import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Send, CheckCircle, Clock, XCircle, Users, UserMinus, UserCheck, UserX, X } from 'lucide-react';
import { getClasses, joinClassAsTeacher, updateEnrollmentStatus } from '../../services/apiService';
import { ConfirmModal, Snackbar } from '../../components/Modals';
import { useModal } from '../../hooks/useModal';

const TeacherClasses = () => {
    const [availableClasses, setAvailableClasses] = useState([]);
    const [myClasses, setMyClasses] = useState([]);
    const [myRequests, setMyRequests] = useState([]);
    const [activeTab, setActiveTab] = useState('my-classes');
    const [selectedClass, setSelectedClass] = useState(null);
    const [classStudents, setClassStudents] = useState([]);
    const [isManageModalOpen, setIsManageModalOpen] = useState(false);

    const { confirmState, showConfirm, closeConfirm, snackbarState, showSnackbar, closeSnackbar } = useModal();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const userStr = localStorage.getItem("user");
            const user = userStr ? JSON.parse(userStr) : null;
            const teacherId = user?.id;

            const response = await getClasses();
            const allClasses = response.data;

            const joined = [];
            const requests = [];
            const available = [];

            if (teacherId) {
                allClasses.forEach(c => {
                    const teacherRecord = c.teachers?.find(t => t.id === teacherId);
                    if (teacherRecord) {
                        // Check status in teacher_classes join table if available
                        const status = teacherRecord.teacher_classes?.status || 'pending'; // safely default if already in list

                        if (status === 'active' || status === 'approved') {
                            joined.push(c);
                        } else if (status === 'pending') {
                            requests.push({
                                id: c.id,
                                className: c.name,
                                requestedAt: teacherRecord.teacher_classes?.createdAt || new Date(),
                                status: status
                            });
                        } else {
                            available.push(c);
                        }
                    } else {
                        available.push(c);
                    }
                });
            } else {
                available.push(...allClasses);
            }

            setMyClasses(joined);
            setMyRequests(requests);
            setAvailableClasses(available);

            // Refresher logic for selected class modal if open
            if (selectedClass) {
                const refreshedClass = allClasses.find(c => c.id === selectedClass.id);
                if (refreshedClass && refreshedClass.students) {
                    // Update the student list for the modal
                    // Filter out rejected? Maybe show all but with status.
                    const studentsWithStatus = refreshedClass.students.map(s => ({
                        ...s,
                        status: s.student_classes?.status || 'pending'
                    }));
                    setClassStudents(studentsWithStatus);
                }
            }

        } catch (error) {
            console.error("Failed to load classes", error);
        }
    };

    const handleRequestJoin = async (classItem) => {
        try {
            await joinClassAsTeacher(classItem.id);
            loadData();
            showSnackbar('Join request submitted successfully!', 'success');
        } catch (error) {
            console.error("Failed to join class", error);
            showSnackbar('Failed to submit join request.', 'error');
        }
    };

    const openManageStudents = (classItem) => {
        setSelectedClass(classItem);
        // Map students and their enrollment status
        const students = classItem.students ? classItem.students.map(s => ({
            ...s,
            status: s.student_classes?.status || 'pending'
        })) : [];

        setClassStudents(students);
        setIsManageModalOpen(true);
    };

    const handleRemoveStudent = async (student) => {
        const confirmed = await showConfirm(
            `This will remove ${student.name} from "${selectedClass.name}". They will need to re-enroll to join again.`,
            {
                title: 'Remove Student?',
                confirmText: 'Remove',
                cancelText: 'Cancel',
                type: 'danger'
            }
        );

        if (!confirmed) return;

        try {
            // Update status to rejected or deleted
            await updateEnrollmentStatus(selectedClass.id, student.id, 'rejected');
            loadData();
            showSnackbar('Student removed from class', 'success');
        } catch (error) {
            console.error("Failed to remove student", error);
            showSnackbar('Failed to remove student.', 'error');
        }
    };

    const handleToggleStudentStatus = async (student) => {
        const newStatus = student.status === 'active' ? 'inactive' : 'active';
        const action = newStatus === 'active' ? 'activate' : 'deactivate';

        const confirmed = await showConfirm(
            `This will ${action} ${student.name} in this class.`,
            {
                title: `${action.charAt(0).toUpperCase() + action.slice(1)} Student?`,
                confirmText: action.charAt(0).toUpperCase() + action.slice(1),
                cancelText: 'Cancel',
                type: newStatus === 'inactive' ? 'warning' : 'info'
            }
        );

        if (!confirmed) return;

        try {
            await updateEnrollmentStatus(selectedClass.id, student.id, newStatus);
            loadData();
            showSnackbar(`Student ${action}d successfully`, 'success');
        } catch (error) {
            console.error("Failed to update status", error);
            showSnackbar('Failed to update student status.', 'error');
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: { bg: '#fff3e0', color: '#e65100', icon: Clock },
            approved: { bg: '#e8f5e9', color: '#2e7d32', icon: CheckCircle },
            active: { bg: '#e8f5e9', color: '#2e7d32', icon: CheckCircle },
            inactive: { bg: '#ffebee', color: '#c62828', icon: XCircle },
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
                    onClick={() => setActiveTab('requests')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: activeTab === 'requests' ? '#1a237e' : '#666',
                        borderBottom: activeTab === 'requests' ? '3px solid #1a237e' : 'none',
                        marginBottom: '-2px'
                    }}
                >
                    My Requests ({myRequests.length})
                </button>
            </div>

            {/* My Classes Tab */}
            {activeTab === 'my-classes' && (
                <div>
                    {myClasses.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>You haven't joined any classes yet.</p>
                            <p style={{ fontSize: '0.9rem' }}>Request to join a class from the "Available Classes" tab.</p>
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
                                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#d4af37' }}>
                                                    {classItem.students ? classItem.students.length : 0}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>Students</div>
                                            </div>
                                        </div>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => openManageStudents(classItem)}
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
                                                fontSize: '0.95rem',
                                                fontWeight: '500',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <Users size={18} />
                                            Manage Students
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
                            <p>No available classes to join at the moment.</p>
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
                                        onClick={() => handleRequestJoin(classItem)}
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
                                        <Send size={18} />
                                        Request to Join
                                    </motion.button>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* My Requests Tab */}
            {activeTab === 'requests' && (
                <div>
                    {myRequests.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <Clock size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>You haven't made any class requests yet.</p>
                        </div>
                    ) : (
                        <div className="card">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #e0e0e0' }}>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Class</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Requested On</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myRequests.map((request) => (
                                        <motion.tr
                                            key={request.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            style={{ borderBottom: '1px solid #f5f5f5' }}
                                        >
                                            <td style={{ padding: '1rem', fontWeight: '500', color: '#333' }}>
                                                {request.className}
                                            </td>
                                            <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                                                {new Date(request.requestedAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                {getStatusBadge(request.status)}
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Student Management Modal */}
            {isManageModalOpen && selectedClass && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '2rem'
                }}>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="card"
                        style={{
                            width: '100%',
                            maxWidth: '800px',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            position: 'relative'
                        }}
                    >
                        <button
                            onClick={() => setIsManageModalOpen(false)}
                            style={{
                                position: 'absolute',
                                top: '1.5rem',
                                right: '1.5rem',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#999',
                                padding: '0.5rem'
                            }}
                        >
                            <X size={24} />
                        </button>

                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '1rem' }}>
                            Manage Students
                        </h2>
                        <p style={{ color: '#666', marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 500 }}>
                            {selectedClass.name}
                        </p>

                        {/* Student Statistics Card */}
                        <div style={{
                            background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            marginBottom: '2rem',
                            border: '1px solid #90caf9'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-around', gap: '1rem' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1a237e' }}>
                                        {classStudents.length}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#1565c0', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Total Enrolled
                                    </div>
                                </div>
                                <div style={{ width: '1px', background: '#90caf9' }}></div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2e7d32' }}>
                                        {classStudents.filter(s => s.status === 'active' || s.status === 'approved').length}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#388e3c', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Active
                                    </div>
                                </div>
                                <div style={{ width: '1px', background: '#90caf9' }}></div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#c62828' }}>
                                        {classStudents.filter(s => s.status === 'inactive' || s.status === 'pending').length}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#d32f2f', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Inactive/Pending
                                    </div>
                                </div>
                            </div>
                        </div>

                        {classStudents.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                                <Users size={48} style={{ marginBottom: '1rem', opacity: 0.5, margin: '0 auto' }} />
                                <p>No students enrolled in this class yet.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                                        <tr>
                                            <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
                                                Student
                                            </th>
                                            <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
                                                Email
                                            </th>
                                            <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
                                                Status
                                            </th>
                                            <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {classStudents.map((student) => (
                                            <tr key={student.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                                <td style={{ padding: '1rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <div style={{
                                                            width: '36px',
                                                            height: '36px',
                                                            borderRadius: '50%',
                                                            background: '#e3f2fd',
                                                            color: '#1565c0',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontWeight: 'bold',
                                                            fontSize: '0.9rem'
                                                        }}>
                                                            {student.name?.charAt(0) || 'S'}
                                                        </div>
                                                        <span style={{ fontWeight: 600, color: '#333' }}>{student.name}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1rem', color: '#555' }}>
                                                    {student.email}
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem',
                                                        padding: '0.25rem 0.75rem',
                                                        background: (student.status === 'active' || student.status === 'approved') ? '#e8f5e9' : '#ffebee',
                                                        color: (student.status === 'active' || student.status === 'approved') ? '#2e7d32' : '#c62828',
                                                        borderRadius: '12px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: '500'
                                                    }}>
                                                        {(student.status === 'active' || student.status === 'approved') ? <CheckCircle size={14} /> : <Clock size={14} />}
                                                        {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                        {student.status === 'pending' && (
                                                            <button
                                                                onClick={() => handleToggleStudentStatus(student)}
                                                                className="btn"
                                                                style={{
                                                                    background: '#4caf50',
                                                                    color: 'white',
                                                                    fontSize: '0.85rem',
                                                                    padding: '0.5rem 0.75rem',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '0.5rem',
                                                                    border: 'none', borderRadius: '6px'
                                                                }}
                                                            >
                                                                <UserCheck size={16} />
                                                                Approve
                                                            </button>
                                                        )}
                                                        {student.status !== 'pending' && (
                                                            <button
                                                                onClick={() => handleToggleStudentStatus(student)}
                                                                className="btn"
                                                                style={{
                                                                    background: (student.status === 'active' || student.status === 'approved') ? '#ff9800' : '#4caf50',
                                                                    color: 'white',
                                                                    fontSize: '0.85rem',
                                                                    padding: '0.5rem 0.75rem',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '0.5rem',
                                                                    border: 'none', borderRadius: '6px'
                                                                }}
                                                            >
                                                                {(student.status === 'active' || student.status === 'approved') ? <UserX size={16} /> : <UserCheck size={16} />}
                                                                {(student.status === 'active' || student.status === 'approved') ? 'Deactivate' : 'Activate'}
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleRemoveStudent(student)}
                                                            className="btn"
                                                            style={{
                                                                background: '#f44336',
                                                                color: 'white',
                                                                fontSize: '0.85rem',
                                                                padding: '0.5rem 0.75rem',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '0.5rem',
                                                                border: 'none', borderRadius: '6px'
                                                            }}
                                                        >
                                                            <UserMinus size={16} />
                                                            Remove
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </motion.div>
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

export default TeacherClasses;
