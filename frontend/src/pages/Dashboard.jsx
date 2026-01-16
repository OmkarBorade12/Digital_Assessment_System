import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, CheckSquare, Users, Settings, LogOut, Bell, Search, BookOpen, Info, CheckCircle, AlertCircle, Menu, X, Award } from 'lucide-react';
import { getNotifications } from '../utils/db';
import './Dashboard.css';

const Dashboard = () => {
    const role = localStorage.getItem('userRole') || 'student';
    const navigate = useNavigate();
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const notificationRef = useRef(null);

    useEffect(() => {
        setNotifications(getNotifications(role));

        // Click outside to close
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [role]);

    const handleLogout = () => {
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        navigate('/login');
    };

    let navItems = [];

    if (role === 'admin') {
        navItems = [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
            { icon: BookOpen, label: 'Classes', path: '/dashboard/classes' },
            { icon: CheckSquare, label: 'Class Requests', path: '/dashboard/class-requests' },
            { icon: Users, label: 'Approvals', path: '/dashboard/approvals' },
            { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
        ];
    } else if (role === 'teacher') {
        navItems = [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
            { icon: BookOpen, label: 'My Classes', path: '/dashboard/teacher-classes' },
            { icon: FileText, label: 'Question Bank', path: '/dashboard/questions' },
            { icon: CheckSquare, label: 'Active Exams', path: '/dashboard/exams' },
            { icon: Award, label: 'Grade Submissions', path: '/dashboard/grade-submissions' },
            { icon: Users, label: 'Students', path: '/dashboard/students' },
            { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
        ];
    } else {
        navItems = [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
            { icon: BookOpen, label: 'My Classes', path: '/dashboard/student-classes' },
            { icon: FileText, label: 'My Exams', path: '/dashboard/exam' },
            { icon: CheckSquare, label: 'Results', path: '/dashboard/results' },
            { icon: Settings, label: 'Profile', path: '/dashboard/profile' },
        ];
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle size={16} color="#4caf50" />;
            case 'warning': return <AlertCircle size={16} color="#ff9800" />;
            default: return <Info size={16} color="#2196f3" />;
        }
    };

    return (
        <div className="dashboard-container">
            {/* Mobile Menu Button */}
            <button
                className="mobile-menu-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
            >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Mobile Overlay */}
            <div
                className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
            />

            <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                <div className="sidebar-brand">
                    <BookOpen color="#ffb300" size={28} />
                    <span>EduAssess</span>
                </div>
                <nav className="nav-links">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/dashboard'}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="sidebar-footer">
                    <div className="nav-item" onClick={handleLogout} style={{ cursor: 'pointer' }}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </div>
                </div>
            </aside>

            <main className="dashboard-main">
                <header className="topbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#757575' }}>
                        <Search size={20} />
                        <input type="text" placeholder="Search..." className="input-field" style={{ border: 'none', background: 'transparent', width: '300px', padding: 0 }} />
                    </div>
                    <div className="user-profile">
                        <div style={{ position: 'relative', marginRight: '1rem', cursor: 'pointer' }} onClick={() => setShowNotifications(!showNotifications)} ref={notificationRef}>
                            <Bell size={20} color="#757575" />
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: -5, right: -5, background: '#f44336', color: 'white', fontSize: '10px', width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {unreadCount}
                                </span>
                            )}

                            {showNotifications && (
                                <div className="notification-dropdown">
                                    <div className="notification-header">
                                        <span>Notifications</span>
                                        <span style={{ fontSize: '0.8rem', color: '#1a237e', cursor: 'pointer' }}>Mark all read</span>
                                    </div>
                                    <div className="notification-list">
                                        {notifications.length > 0 ? (
                                            notifications.map(n => (
                                                <div key={n.id} className={`notification-item ${!n.read ? 'unread' : ''}`}>
                                                    <div className="notification-icon-box">
                                                        {getNotificationIcon(n.type)}
                                                    </div>
                                                    <div className="notification-content">
                                                        <h4>{n.title}</h4>
                                                        <p>{n.message}</p>
                                                        <span className="time">{n.time}</span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="notification-item">
                                                <p style={{ textAlign: 'center', width: '100%' }}>No notifications</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                                {localStorage.getItem('userName')}
                            </p>
                            <p style={{ fontSize: '0.8rem', color: '#999' }}>{role.charAt(0).toUpperCase() + role.slice(1)}</p>
                        </div>
                        <div className="avatar">
                            {localStorage.getItem('userName')
                                ? localStorage.getItem('userName').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                                : 'U'}
                        </div>
                    </div>
                </header>

                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
