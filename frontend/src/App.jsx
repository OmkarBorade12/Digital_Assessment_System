import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DashboardHome from './pages/dashboard/Home';
import Exam from './pages/dashboard/Exam';
import AdminApprovals from './pages/dashboard/AdminApprovals';

import { seedDatabase } from './utils/db';

import QuestionBank from './pages/dashboard/QuestionBank';
import ActiveExams from './pages/dashboard/ActiveExams';
import Students from './pages/dashboard/Students';
import Settings from './pages/dashboard/Settings';
import StudentResults from './pages/dashboard/StudentResults';
import StudentProfile from './pages/dashboard/StudentProfile';
import ClassManagement from './pages/dashboard/ClassManagement';
import ClassRequests from './pages/dashboard/ClassRequests';
import TeacherClasses from './pages/dashboard/TeacherClasses';
import StudentClasses from './pages/dashboard/StudentClasses';
import GradeSubmissions from './pages/dashboard/GradeSubmissions';

function App() {
  React.useEffect(() => {
    seedDatabase();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<DashboardHome />} />
          <Route path="exam" element={<Exam />} />
          <Route path="approvals" element={<AdminApprovals />} />

          {/* Admin Routes */}
          <Route path="classes" element={<ClassManagement />} />
          <Route path="class-requests" element={<ClassRequests />} />

          {/* Teacher Routes */}
          <Route path="questions" element={<QuestionBank />} />
          <Route path="exams" element={<ActiveExams />} />
          <Route path="students" element={<Students />} />
          <Route path="teacher-classes" element={<TeacherClasses />} />
          <Route path="grade-submissions" element={<GradeSubmissions />} />

          {/* Student Routes */}
          <Route path="student-classes" element={<StudentClasses />} />

          {/* Common/Student Routes */}
          <Route path="settings" element={<Settings />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="profile" element={<StudentProfile />} />

          <Route path="*" element={<DashboardHome />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
