import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, X, User, UserCheck, GraduationCap } from 'lucide-react';
import { getClasses, updateEnrollmentStatus, updateTeacherStatus } from '../../services/apiService';

const ClassRequests = () => {
    const [teacherRequests, setTeacherRequests] = useState([]);
    const [studentEnrollments, setStudentEnrollments] = useState([]);
    const [activeTab, setActiveTab] = useState('students'); // Default to students as that's the priority

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        try {
            const response = await getClasses();
            const classes = response.data;
            const pendingStudents = [];
            const pendingTeachers = [];

            classes.forEach(cls => {
                // Process Student Enrollments
                if (cls.students && Array.isArray(cls.students)) {
                    cls.students.forEach(student => {
                        // Check if student_classes exists and has status 'pending'
                        const joinData = student.student_classes || student.student_class || student.enrolledClasses;

                        if (joinData && joinData.status === 'pending') {
                            pendingStudents.push({
                                id: `enr-${cls.id}-${student.id}`,
                                studentId: student.id,
                                studentName: student.name,
                                classId: cls.id,
                                className: cls.name,
                                enrolledAt: joinData.createdAt || new Date(),
                                status: 'pending'
                            });
                        }
                    });
                }

                // Process Teacher Requests
                if (cls.teachers && Array.isArray(cls.teachers)) {
                    cls.teachers.forEach(teacher => {
                        // Check if teacher_classes exists and has status 'pending'
                        const joinData = teacher.teacher_classes || teacher.teacher_class || teacher.teachingClasses;

                        if (joinData && joinData.status === 'pending') {
                            pendingTeachers.push({
                                id: `req-${cls.id}-${teacher.id}`,
                                teacherId: teacher.id,
                                teacherName: teacher.name,
                                classId: cls.id,
                                className: cls.name,
                                requestedAt: joinData.createdAt || new Date(),
                                status: 'pending'
                            });
                        }
                    });
                }
            });

            setStudentEnrollments(pendingStudents);
            setTeacherRequests(pendingTeachers);
        } catch (error) {
            console.error("Failed to load requests", error);
        }
    };

    const handleTeacherAction = async (requestId, action) => {
        // Find request to get IDs
        const request = teacherRequests.find(r => r.id === requestId);
        if (!request) return;

        const status = action === 'approve' ? 'active' : 'rejected';

        try {
            await updateTeacherStatus(request.classId, request.teacherId, status);
            loadRequests();
        } catch (error) {
            console.error("Failed to update teacher request", error);
        }
    };

    const handleStudentAction = async (enrollmentId, action) => {
        const enrollment = studentEnrollments.find(e => e.id === enrollmentId);
        if (!enrollment) return;

        const status = action === 'approve' ? 'active' : 'rejected';

        try {
            await updateEnrollmentStatus(enrollment.classId, enrollment.studentId, status);
            loadRequests();
        } catch (error) {
            console.error("Failed to update enrollment", error);
        }
    };

    return (
        <div>
            <h2 style={{ color: '#1a237e', marginBottom: '2rem' }}>Class Requests & Enrollments</h2>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                borderBottom: '2px solid #e0e0e0'
            }}>
                <button
                    onClick={() => setActiveTab('teachers')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: activeTab === 'teachers' ? '#1a237e' : '#666',
                        borderBottom: activeTab === 'teachers' ? '3px solid #1a237e' : 'none',
                        marginBottom: '-2px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <UserCheck size={20} />
                    Teacher Requests ({teacherRequests.length})
                </button>
                <button
                    onClick={() => setActiveTab('students')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: activeTab === 'students' ? '#1a237e' : '#666',
                        borderBottom: activeTab === 'students' ? '3px solid #1a237e' : 'none',
                        marginBottom: '-2px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <GraduationCap size={20} />
                    Student Enrollments ({studentEnrollments.length})
                </button>
            </div>

            {/* Teacher Requests Tab */}
            {activeTab === 'teachers' && (
                <div>
                    {teacherRequests.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <UserCheck size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>No pending teacher class requests.</p>
                        </div>
                    ) : (
                        <div className="card">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #e0e0e0' }}>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Teacher</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Class</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Requested</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {teacherRequests.map((request) => (
                                        <motion.tr
                                            key={request.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            style={{ borderBottom: '1px solid #f5f5f5' }}
                                        >
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: '50%',
                                                        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#0d47a1'
                                                    }}>
                                                        <User size={20} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: '500', color: '#333' }}>
                                                            {request.teacherName}
                                                        </div>
                                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>
                                                            Teacher
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.5rem 1rem',
                                                    background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
                                                    color: '#e65100',
                                                    borderRadius: '8px',
                                                    fontSize: '0.9rem',
                                                    fontWeight: '500'
                                                }}>
                                                    {request.className}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                                                {new Date(request.requestedAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => handleTeacherAction(request.id, 'approve')}
                                                        style={{
                                                            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                                                            color: 'white',
                                                            border: 'none',
                                                            padding: '0.5rem 1rem',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            fontSize: '0.9rem',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        <Check size={16} />
                                                        Approve
                                                    </motion.button>
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => handleTeacherAction(request.id, 'reject')}
                                                        style={{
                                                            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                                                            color: 'white',
                                                            border: 'none',
                                                            padding: '0.5rem 1rem',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            fontSize: '0.9rem',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                        Reject
                                                    </motion.button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Student Enrollments Tab */}
            {activeTab === 'students' && (
                <div>
                    {studentEnrollments.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                            <GraduationCap size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>No pending student enrollments.</p>
                        </div>
                    ) : (
                        <div className="card">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #e0e0e0' }}>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Student</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Class</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Enrolled</th>
                                        <th style={{ padding: '1rem', color: '#1a237e', fontWeight: '600' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentEnrollments.map((enrollment) => (
                                        <motion.tr
                                            key={enrollment.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            style={{ borderBottom: '1px solid #f5f5f5' }}
                                        >
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: '50%',
                                                        background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#e65100'
                                                    }}>
                                                        <GraduationCap size={20} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: '500', color: '#333' }}>
                                                            {enrollment.studentName}
                                                        </div>
                                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>
                                                            Student
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.5rem 1rem',
                                                    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                                                    color: '#0d47a1',
                                                    borderRadius: '8px',
                                                    fontSize: '0.9rem',
                                                    fontWeight: '500'
                                                }}>
                                                    {enrollment.className}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                                                {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => handleStudentAction(enrollment.id, 'approve')}
                                                        style={{
                                                            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                                                            color: 'white',
                                                            border: 'none',
                                                            padding: '0.5rem 1rem',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            fontSize: '0.9rem',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        <Check size={16} />
                                                        Approve
                                                    </motion.button>
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => handleStudentAction(enrollment.id, 'reject')}
                                                        style={{
                                                            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                                                            color: 'white',
                                                            border: 'none',
                                                            padding: '0.5rem 1rem',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            fontSize: '0.9rem',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                        Reject
                                                    </motion.button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ClassRequests;
