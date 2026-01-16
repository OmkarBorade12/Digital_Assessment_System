import { broadcast } from './crossTabSync.js';

// Reset database completely for testing
export const resetDatabase = () => {
    // Clear all data
    localStorage.removeItem('registeredUsers');
    localStorage.removeItem('classes');
    localStorage.removeItem('classRequests');
    localStorage.removeItem('classEnrollments');
    localStorage.removeItem('exams');
    localStorage.removeItem('questions');
    localStorage.removeItem('results');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');

    // Reseed with fresh data
    const dummyUsers = [
        {
            id: 'admin-001',
            name: 'System Administrator',
            email: 'admin@eduassess.com',
            password: 'admin',
            role: 'admin',
            status: 'active'
        }
    ];
    localStorage.setItem('registeredUsers', JSON.stringify(dummyUsers));

    // Initialize empty arrays
    localStorage.setItem('classes', JSON.stringify([]));
    localStorage.setItem('classRequests', JSON.stringify([]));
    localStorage.setItem('classEnrollments', JSON.stringify([]));
    localStorage.setItem('exams', JSON.stringify([]));
    localStorage.setItem('questions', JSON.stringify([]));
    localStorage.setItem('results', JSON.stringify([]));

    // Create a sample class for testing
    const sampleClass = {
        id: 'class-001',
        name: 'Grade 10 - Section A',
        subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology'],
        teachers: [],
        students: [],
        createdAt: new Date().toISOString()
    };
    localStorage.setItem('classes', JSON.stringify([sampleClass]));

    console.log('Database reset successfully!');
    return true;
};

export const seedDatabase = () => {
    const users = localStorage.getItem('registeredUsers');
    if (!users || JSON.parse(users).length <= 1) {
        const dummyUsers = [
            {
                id: 'admin-001',
                name: 'System Administrator',
                email: 'admin@eduassess.com',
                password: 'admin',
                role: 'admin',
                status: 'active'
            },
            {
                id: 'teacher-001',
                name: 'Sarah Johnson',
                email: 'sarah@edu.com',
                password: 'pass',
                role: 'teacher',
                status: 'active'
            },
            {
                id: 'teacher-002',
                name: 'Michael Chen',
                email: 'michael@edu.com',
                password: 'pass',
                role: 'teacher',
                status: 'pending'
            },

        ];
        localStorage.setItem('registeredUsers', JSON.stringify(dummyUsers));
    }

    // Initialize classes if not exists
    const classes = localStorage.getItem('classes');
    if (!classes) {
        localStorage.setItem('classes', JSON.stringify([]));
    }

    // Initialize class requests if not exists
    const classRequests = localStorage.getItem('classRequests');
    if (!classRequests) {
        localStorage.setItem('classRequests', JSON.stringify([]));
    }

    // Initialize class enrollments if not exists
    const classEnrollments = localStorage.getItem('classEnrollments');
    if (!classEnrollments) {
        localStorage.setItem('classEnrollments', JSON.stringify([]));
    }
};

export const updateUser = (user) => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
        users[index] = user;
        localStorage.setItem('registeredUsers', JSON.stringify(users));
        broadcast('user-updated', { user });
    }
    return users;
};

export const deleteUser = (userId) => {
    let users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    users = users.filter(u => u.id !== userId);
    localStorage.setItem('registeredUsers', JSON.stringify(users));
    broadcast('user-deleted', { userId });
    return users;
};

// Exam Helpers
export const getExams = () => {
    let exams = JSON.parse(localStorage.getItem('exams') || '[]');
    let hasUpdates = false;
    const now = new Date();

    exams = exams.map(exam => {
        if (!exam.date || !exam.startTime || !exam.endTime) return exam;

        const startDateTime = new Date(`${exam.date}T${exam.startTime}`);
        const endDateTime = new Date(`${exam.date}T${exam.endTime}`);

        let newStatus = exam.status;

        if (now > endDateTime) {
            newStatus = 'Inactive';
        } else if (now >= startDateTime && now <= endDateTime) {
            newStatus = 'Active';
        } else {
            // Optional: If you want to auto-set to Scheduled if it's in future
            // but user might have manually set it to something else initially.
            // Usually 'Scheduled' is default for future.
            if (newStatus !== 'Inactive' && newStatus !== 'Active') {
                newStatus = 'Scheduled';
            }
        }

        if (newStatus !== exam.status) {
            hasUpdates = true;
            return { ...exam, status: newStatus };
        }
        return exam;
    });

    if (hasUpdates) {
        localStorage.setItem('exams', JSON.stringify(exams));
    }

    return exams;
};

export const saveExam = (exam) => {
    const exams = getExams();
    const index = exams.findIndex(e => e.id === exam.id);
    if (index >= 0) {
        exams[index] = exam;
    } else {
        exams.push(exam);
    }
    localStorage.setItem('exams', JSON.stringify(exams));
    broadcast('exam-updated', { exam });
    return exams;
};

// Question Bank Helpers
export const getQuestions = () => {
    return JSON.parse(localStorage.getItem('questions') || '[]');
};

export const saveQuestion = (question) => {
    const questions = getQuestions();
    const index = questions.findIndex(q => q.id === question.id);
    if (index >= 0) {
        questions[index] = question;
    } else {
        questions.push(question);
    }
    localStorage.setItem('questions', JSON.stringify(questions));
    broadcast('question-updated', { question });
    return questions;
};

export const deleteQuestion = (id) => {
    const questions = getQuestions();
    const newQuestions = questions.filter(q => q.id !== id);
    localStorage.setItem('questions', JSON.stringify(newQuestions));
    return newQuestions;
};

// Results Helpers
export const getResults = () => {
    return JSON.parse(localStorage.getItem('results') || '[]');
};

export const saveResult = (result) => {
    const results = getResults();
    results.push(result);
    localStorage.setItem('results', JSON.stringify(results));
    broadcast('result-saved', { result });
    return results;
};

export const getStudents = () => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    return users.filter(u => u.role === 'student');
};

export const getStats = (role) => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const exams = JSON.parse(localStorage.getItem('exams') || '[]');
    const questions = JSON.parse(localStorage.getItem('questions') || '[]');
    const results = JSON.parse(localStorage.getItem('results') || '[]'); // Fetch results

    // ... rest of function ...

    if (role === 'admin' || role === 'teacher') {
        const studentCount = users.filter(u => u.role === 'student').length;
        const pendingCount = users.filter(u => u.role === 'teacher' && u.status === 'pending').length;
        const teacherCount = users.filter(u => u.role === 'teacher' && u.status === 'active').length;
        const activeExamsCount = exams.filter(e => e.status === 'Active').length;

        return {
            totalStudents: studentCount,
            pendingApprovals: pendingCount,
            totalTeachers: teacherCount,
            activeExams: activeExamsCount
        };
    }

    // Student Stats
    if (role === 'student') {
        const userName = localStorage.getItem('userName');
        const studentResults = results.filter(r => r.studentName === userName);

        let avgGrade = 0;
        if (studentResults.length > 0) {
            const totalScore = studentResults.reduce((sum, r) => sum + r.score, 0);
            const maxScore = studentResults.reduce((sum, r) => sum + r.totalMarks, 0);
            avgGrade = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
        }

        return {
            upcomingExams: exams.filter(e => e.status === 'Active').length,
            completedExams: studentResults.length,
            averageGrade: studentResults.length > 0 ? `${avgGrade}%` : 'N/A',
            attendance: '100%' // Placeholder
        };
    }

    return null;
};

export const getNotifications = (role) => {
    const commonNotifications = [
        {
            id: 1,
            title: 'System Maintenance',
            message: 'Scheduled maintenance on Sunday at 2:00 AM.',
            time: '2 hours ago',
            read: false,
            type: 'system'
        }
    ];

    const teacherNotifications = [
        {
            id: 2,
            title: 'New Student Enrollment',
            message: '3 new students have enrolled in "React Basics".',
            time: '5 hours ago',
            read: false,
            type: 'info'
        },

    ];

    const studentNotifications = [
        {
            id: 4,
            title: 'Exam Result Published',
            message: 'Results for "JavaScript Fundamentals" are out!',
            time: '30 mins ago',
            read: false,
            type: 'success'
        },
        {
            id: 5,
            title: 'Upcoming Exam Reminder',
            message: 'Don\'t forget your "Data Structures" exam tomorrow.',
            time: '1 day ago',
            read: true,
            type: 'warning'
        }
    ];

    const adminNotifications = [
        {
            id: 6,
            title: 'New Teacher Registration',
            message: 'Michael Chen is awaiting approval.',
            time: '1 hour ago',
            read: false,
            type: 'warning'
        }
    ];

    if (role === 'admin') return [...adminNotifications, ...commonNotifications];
    if (role === 'teacher') return [...teacherNotifications, ...commonNotifications];
    return [...studentNotifications, ...commonNotifications];
};

// ============================================
// CLASS MANAGEMENT HELPERS
// ============================================

// Get all classes
export const getClasses = () => {
    return JSON.parse(localStorage.getItem('classes') || '[]');
};

// Save or update a class
export const saveClass = (classData) => {
    const classes = getClasses();
    const index = classes.findIndex(c => c.id === classData.id);
    if (index >= 0) {
        classes[index] = classData;
    } else {
        classes.push(classData);
    }
    localStorage.setItem('classes', JSON.stringify(classes));
    broadcast('class-updated', { classData });
    return classes;
};

// Delete a class
export const deleteClass = (classId) => {
    let classes = getClasses();
    classes = classes.filter(c => c.id !== classId);
    localStorage.setItem('classes', JSON.stringify(classes));
    return classes;
};

// ============================================
// CLASS TEACHER REQUEST HELPERS
// ============================================

// Get all class teacher requests
export const getClassRequests = () => {
    return JSON.parse(localStorage.getItem('classRequests') || '[]');
};

// Teacher requests to join a class
export const requestClassJoin = (teacherId, teacherName, classId, className) => {
    const requests = getClassRequests();
    const newRequest = {
        id: `req-${Date.now()}`,
        teacherId,
        teacherName,
        classId,
        className,
        status: 'pending',
        requestedAt: new Date().toISOString()
    };
    requests.push(newRequest);
    localStorage.setItem('classRequests', JSON.stringify(requests));
    return requests;
};

// Admin approves/rejects teacher class request
export const updateClassRequest = (requestId, status) => {
    const requests = getClassRequests();
    const index = requests.findIndex(r => r.id === requestId);
    if (index >= 0) {
        requests[index].status = status;

        // If approved, add teacher to class
        if (status === 'approved') {
            const request = requests[index];
            const classes = getClasses();
            const classIndex = classes.findIndex(c => c.id === request.classId);
            if (classIndex >= 0) {
                if (!classes[classIndex].teachers) {
                    classes[classIndex].teachers = [];
                }
                if (!classes[classIndex].teachers.includes(request.teacherId)) {
                    classes[classIndex].teachers.push(request.teacherId);
                }
                localStorage.setItem('classes', JSON.stringify(classes));
            }
        }
    }
    localStorage.setItem('classRequests', JSON.stringify(requests));
    return requests;
};

// Get pending teacher requests
export const getPendingClassRequests = () => {
    const requests = getClassRequests();
    return requests.filter(r => r.status === 'pending');
};

// ============================================
// CLASS STUDENT ENROLLMENT HELPERS
// ============================================

// Get all class enrollments
export const getClassEnrollments = () => {
    return JSON.parse(localStorage.getItem('classEnrollments') || '[]');
};

// Student enrolls in a class
export const enrollInClass = (studentId, studentName, classId, className) => {
    const enrollments = getClassEnrollments();
    const newEnrollment = {
        id: `enr-${Date.now()}`,
        studentId,
        studentName,
        classId,
        className,
        status: 'pending',
        enrolledAt: new Date().toISOString()
    };
    enrollments.push(newEnrollment);
    localStorage.setItem('classEnrollments', JSON.stringify(enrollments));
    return enrollments;
};

// Admin approves/rejects student enrollment
export const updateEnrollment = (enrollmentId, status) => {
    const enrollments = getClassEnrollments();
    const index = enrollments.findIndex(e => e.id === enrollmentId);
    if (index >= 0) {
        enrollments[index].status = status;

        // If approved, add student to class
        if (status === 'approved') {
            const enrollment = enrollments[index];
            const classes = getClasses();
            const classIndex = classes.findIndex(c => c.id === enrollment.classId);
            if (classIndex >= 0) {
                if (!classes[classIndex].students) {
                    classes[classIndex].students = [];
                }
                if (!classes[classIndex].students.includes(enrollment.studentId)) {
                    classes[classIndex].students.push(enrollment.studentId);
                }
                localStorage.setItem('classes', JSON.stringify(classes));
            }
        }
    }
    localStorage.setItem('classEnrollments', JSON.stringify(enrollments));
    return enrollments;
};

// Get pending enrollments
export const getPendingEnrollments = () => {
    const enrollments = getClassEnrollments();
    return enrollments.filter(e => e.status === 'pending');
};

// Get classes for a specific teacher
export const getTeacherClasses = (teacherId) => {
    const classes = getClasses();
    return classes.filter(c => c.teachers && c.teachers.includes(teacherId));
};

// Get classes for a specific student
export const getStudentClasses = (studentId) => {
    const classes = getClasses();
    return classes.filter(c => c.students && c.students.includes(studentId));
};

// Get approved enrollments for a student
export const getStudentEnrollments = (studentId) => {
    const enrollments = getClassEnrollments();
    return enrollments.filter(e => e.studentId === studentId);
};

// Get approved class requests for a teacher
export const getTeacherRequests = (teacherId) => {
    const requests = getClassRequests();
    return requests.filter(r => r.teacherId === teacherId);
};

// Check if student is enrolled in a class
export const isStudentInClass = (studentId, classId) => {
    const classes = getClasses();
    const classData = classes.find(c => c.id === classId);
    return classData && classData.students && classData.students.includes(studentId);
};

// Check if teacher is assigned to a class
export const isTeacherInClass = (teacherId, classId) => {
    const classes = getClasses();
    const classData = classes.find(c => c.id === classId);
    return classData && classData.teachers && classData.teachers.includes(teacherId);
};

// Get exams for a specific class
export const getClassExams = (classId) => {
    const exams = getExams();
    return exams.filter(e => e.classId === classId);
};

// Get exams for student's enrolled classes
export const getStudentAvailableExams = (studentId) => {
    const studentClasses = getStudentClasses(studentId);
    const classIds = studentClasses.map(c => c.id);
    const exams = getExams();
    return exams.filter(e => e.classId && classIds.includes(e.classId));
};
