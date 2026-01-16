import React from 'react';
import { Users, FileText, CheckSquare, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

import { getStats, getExams } from '../../utils/db';

const DashboardHome = () => {
    const role = localStorage.getItem('userRole') || 'student';
    const dynStats = getStats(role); // Will return null for student currently

    // Default student stats (can be expanded later with real exam history)
    const studentStats = dynStats ? [
        { label: 'Upcoming Exams', value: dynStats.upcomingExams, icon: Clock, color: '#ef6c00' }, // 1 Hardcoded exam exists
        { label: 'Calculated Grade', value: dynStats.averageGrade, icon: FileText, color: '#1a237e' },
        { label: 'Exams Completed', value: dynStats.completedExams, icon: CheckSquare, color: '#4caf50' },
        { label: 'Attendance', value: dynStats.attendance, icon: Users, color: '#0288d1' }
    ] : [
        { label: 'Upcoming Exams', value: '1', icon: Clock, color: '#ef6c00' },
        { label: 'Calculated Grade', value: 'N/A', icon: FileText, color: '#1a237e' },
        { label: 'Exams Completed', value: '0', icon: CheckSquare, color: '#4caf50' },
        { label: 'Attendance', value: '100%', icon: Users, color: '#0288d1' }
    ];

    const adminStats = dynStats ? [
        { label: 'Total Students', value: dynStats.totalStudents, icon: Users, color: '#1a237e' },
        { label: 'Active Exams', value: dynStats.activeExams, icon: Clock, color: '#ef6c00' },
        { label: 'Total Teachers', value: dynStats.totalTeachers, icon: FileText, color: '#0288d1' },
        { label: 'Pending Approvals', value: dynStats.pendingApprovals, icon: CheckSquare, color: '#4caf50' }
    ] : [];

    // Filtered stats for teachers
    const teacherStats = dynStats ? [
        { label: 'Total Students', value: dynStats.totalStudents, icon: Users, color: '#1a237e' },
        { label: 'Active Exams', value: dynStats.activeExams, icon: Clock, color: '#ef6c00' },
        // Teachers don't need to see other teachers or approval status
    ] : [];

    let stats = studentStats;
    if (role === 'admin') stats = adminStats;
    if (role === 'teacher') stats = teacherStats;

    return (
        <div>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h2 style={{ marginBottom: '1.5rem', color: '#1a237e', fontWeight: 700 }}>Overview</h2>
                <div className="stats-grid">
                    {stats.map((stat, i) => (
                        <motion.div
                            className="stat-card"
                            key={i}
                            whileHover={{ y: -5 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <div className="stat-icon" style={{ background: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={28} />
                            </div>
                            <div className="stat-info">
                                <h3>{stat.value}</h3>
                                <p>{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="recent-activity">
                    <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>
                        {role === 'teacher' || role === 'admin' ? 'Recent Activity' : 'Upcoming Schedule'}
                    </h3>

                    {(role === 'student') ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {getExams().filter(e => e.status === 'Active').length > 0 ? (
                                getExams().filter(e => e.status === 'Active').map(exam => (
                                    <div key={exam.id} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '1rem',
                                        background: '#f8f9fa',
                                        borderRadius: '0.5rem',
                                        borderLeft: '4px solid #1a237e'
                                    }}>
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '1rem', color: '#333' }}>{exam.title}</h4>
                                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#777' }}>Available Now • {exam.duration}</p>
                                        </div>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '1rem',
                                            background: '#e3f2fd',
                                            color: '#1565c0',
                                            fontSize: '0.85rem',
                                            fontWeight: 600
                                        }}>
                                            Active
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div style={{ padding: '2rem', textAlign: 'center', color: '#757575', background: '#f9f9f9', borderRadius: '0.5rem' }}>
                                    <p>No upcoming exams scheduled.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#757575', background: '#f9f9f9', borderRadius: '0.5rem' }}>
                            <p>System is ready. No recent activity recorded.</p>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

export default DashboardHome;
