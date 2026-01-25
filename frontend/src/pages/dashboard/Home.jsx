import React, { useState, useEffect } from 'react';
import { Users, FileText, CheckSquare, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

import { getUsers, getExams, getResults, getClasses } from '../../services/apiService';

const DashboardHome = () => {
    const role = localStorage.getItem('userRole') || 'student';
    // State for stats
    const [statsData, setStatsData] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        activeExams: 0,
        pendingApprovals: 0,
        // Student specific
        studentUpcomingExams: 0,
        studentCompletedExams: 0,
        studentAvgGrade: 'N/A'
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const userStr = localStorage.getItem("user");
                const user = userStr ? JSON.parse(userStr) : null;
                const userId = user?.id;

                if (role === 'student') {
                    const [resultsRes, examsRes, classesRes] = await Promise.all([
                        getResults(),
                        getExams(),
                        getClasses()
                    ]);

                    const allResults = resultsRes.data || [];
                    const allExams = examsRes.data || [];
                    const allClasses = classesRes.data || [];

                    // 1. Calculate Completed Exams
                    const myResults = allResults.filter(r => r.studentId === userId);
                    const completedCount = myResults.length;

                    // 2. Calculate Average Grade
                    let avgGrade = 'N/A';
                    const gradedResults = myResults.filter(r => r.status !== 'Pending Grading' && r.totalMarks > 0);
                    if (gradedResults.length > 0) {
                        const totalPercentage = gradedResults.reduce((sum, r) => {
                            return sum + ((r.score / r.totalMarks) * 100);
                        }, 0);
                        avgGrade = (totalPercentage / gradedResults.length).toFixed(1) + '%';
                    } else if (completedCount > 0) {
                        avgGrade = 'Pending';
                    }

                    // 3. Calculate Upcoming Active Exams
                    // Logic from Exam.jsx: Find active exams for enrolled classes
                    const enrolledClassIds = allClasses
                        .filter(cls => {
                            const studentRecord = cls.students?.find(s => s.id === userId);
                            return studentRecord && (studentRecord.student_classes?.status === 'active' || studentRecord.student_classes?.status === 'approved');
                        })
                        .map(cls => cls.id);

                    // Filter exams that are active AND belong to my classes AND I haven't submitted yet
                    const upcomingExams = allExams.filter(exam => {
                        const isEnrolled = enrolledClassIds.includes(exam.classId);
                        const isActive = exam.status === 'Active';
                        const alreadySubmitted = myResults.some(r => r.examId === exam.id);
                        return isEnrolled && isActive && !alreadySubmitted;
                    }).length;

                    setStatsData(prev => ({
                        ...prev,
                        studentUpcomingExams: upcomingExams,
                        studentCompletedExams: completedCount,
                        studentAvgGrade: avgGrade
                    }));

                } else {
                    // Admin/Teacher Metrics
                    const [usersRes, examsRes] = await Promise.all([
                        getUsers(),
                        getExams()
                    ]);
                    const users = usersRes.data || [];
                    const exams = examsRes.data || [];

                    setStatsData({
                        totalStudents: users.filter(u => u.role === 'student').length,
                        totalTeachers: users.filter(u => u.role === 'teacher').length,
                        pendingApprovals: users.filter(u => u.role === 'teacher' && u.status === 'pending').length,
                        activeExams: exams.filter(e => e.status === 'Active').length,
                        studentUpcomingExams: 0,
                        studentCompletedExams: 0,
                        studentAvgGrade: 'N/A'
                    });
                }

            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }
        };

        if (role) {
            fetchStats();
        }
    }, [role]);


    // Default student stats (can be expanded later with real exam history)
    const studentStats = [
        { label: 'Upcoming Exams', value: statsData.studentUpcomingExams, icon: Clock, color: '#ef6c00' },
        { label: 'Calculated Grade', value: statsData.studentAvgGrade, icon: FileText, color: '#1a237e' },
        { label: 'Exams Completed', value: statsData.studentCompletedExams, icon: CheckSquare, color: '#4caf50' }
    ];

    const adminStats = [
        { label: 'Total Students', value: statsData.totalStudents, icon: Users, color: '#1a237e' },
        { label: 'Active Exams', value: statsData.activeExams, icon: Clock, color: '#ef6c00' },
        { label: 'Total Teachers', value: statsData.totalTeachers, icon: FileText, color: '#0288d1' },
        { label: 'Pending Approvals', value: statsData.pendingApprovals, icon: CheckSquare, color: '#4caf50' }
    ];

    // Filtered stats for teachers
    const teacherStats = [
        { label: 'Total Students', value: statsData.totalStudents, icon: Users, color: '#1a237e' },
        { label: 'Active Exams', value: statsData.activeExams, icon: Clock, color: '#ef6c00' },
    ];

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
                            {statsData.activeExams > 0 ? (
                                <div style={{ padding: '1rem', background: '#e3f2fd', color: '#1565c0', borderRadius: '0.5rem' }}>
                                    You have active exams available! Check the "Active Exams" section.
                                </div>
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
