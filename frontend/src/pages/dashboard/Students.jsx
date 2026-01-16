import React, { useState, useEffect } from 'react';
import { Search, Mail, MoreHorizontal, GraduationCap, CheckCircle, XCircle, UserPlus } from 'lucide-react';
import { getStudents, updateUser, deleteUser } from '../../utils/db';
import { useDataSync } from '../../utils/useCrossTabSync';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [activeMenu, setActiveMenu] = useState(null); // ID of student whose menu is open

    const refreshStudents = () => {
        setStudents(getStudents());
    };

    useEffect(() => {
        refreshStudents();
    }, []);

    // Listen for changes from other tabs
    useDataSync(refreshStudents);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (activeMenu && !event.target.closest('.action-menu-container')) {
                setActiveMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [activeMenu]);

    const handleToggleStatus = (student) => {
        const newStatus = student.status === 'active' ? 'inactive' : 'active';
        const updatedStudent = { ...student, status: newStatus };
        updateUser(updatedStudent);
        setStudents(getStudents()); // Refresh list
        setActiveMenu(null);
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to remove this student? This action cannot be undone.")) {
            deleteUser(id);
            setStudents(getStudents()); // Refresh list
        }
        setActiveMenu(null);
    };

    const [searchTerm, setSearchTerm] = useState("");

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-fade-in" style={{ minHeight: '80vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>Students</h2>
                    <p style={{ color: '#757575' }}>Manage enrolled students and view their progress.</p>
                </div>
                <div className="input-field" style={{ width: '300px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={20} color="#9aa0a6" />
                    <input
                        type="text"
                        placeholder="Search student..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%' }}
                    />
                </div>
            </div>

            {students.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', color: '#757575', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                    <div style={{ background: '#e8f5e9', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <GraduationCap size={40} color="#2e7d32" />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.75rem' }}>No Students Yet</h3>
                    <p style={{ marginBottom: '2rem', maxWidth: '400px', lineHeight: 1.6 }}>There are no students currently enrolled in the platform. Students will appear here once they register.</p>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'visible' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Student</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Enrolled Date</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Progress</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <tr key={student.id} style={{ borderBottom: '1px solid #f0f0f0', transition: 'background 0.2s' }} className="hover:bg-gray-50">
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e3f2fd', color: '#1565c0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p style={{ fontWeight: 600, color: '#333', margin: 0 }}>{student.name}</p>
                                                    <p style={{ fontSize: '0.85rem', color: '#757575', margin: 0, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <Mail size={12} /> {student.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem', color: '#555' }}>
                                            Jan 14, 2026
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '1rem',
                                                fontSize: '0.85rem',
                                                fontWeight: 500,
                                                background: student.status === 'active' ? '#e8f5e9' : '#ffebee',
                                                color: student.status === 'active' ? '#2e7d32' : '#c62828'
                                            }}>
                                                {student.status === 'active' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                                {student.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <div style={{ width: '100%', maxWidth: '150px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                                                    <span>AVG Grade</span>
                                                    <span style={{ fontWeight: 600 }}>0%</span>
                                                </div>
                                                <div style={{ width: '100%', height: '6px', background: '#f0f0f0', borderRadius: '3px', overflow: 'hidden' }}>
                                                    <div style={{ width: '0%', height: '100%', background: '#4caf50', borderRadius: '3px' }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem', textAlign: 'right', position: 'relative' }} className="action-menu-container">
                                            <button
                                                onClick={() => setActiveMenu(activeMenu === student.id ? null : student.id)}
                                                style={{ color: '#999', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer', border: 'none', background: 'transparent' }}
                                                className="hover:bg-gray-100 hover:text-gray-700"
                                            >
                                                <MoreHorizontal size={20} />
                                            </button>

                                            {activeMenu === student.id && (
                                                <div className="animate-fade-in" style={{
                                                    position: 'absolute',
                                                    right: '1.5rem',
                                                    top: '3.5rem',
                                                    background: 'white',
                                                    borderRadius: '0.5rem',
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                                    border: '1px solid #f0f0f0',
                                                    zIndex: 10,
                                                    width: '160px',
                                                    textAlign: 'left',
                                                    overflow: 'hidden'
                                                }}>
                                                    <button
                                                        onClick={() => handleToggleStatus(student)}
                                                        style={{
                                                            display: 'block',
                                                            width: '100%',
                                                            padding: '0.75rem 1rem',
                                                            textAlign: 'left',
                                                            background: 'none',
                                                            border: 'none',
                                                            borderBottom: '1px solid #f9f9f9',
                                                            cursor: 'pointer',
                                                            color: student.status === 'active' ? '#d32f2f' : '#388e3c',
                                                            fontSize: '0.9rem'
                                                        }}
                                                        className="hover:bg-gray-50"
                                                    >
                                                        {student.status === 'active' ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(student.id)}
                                                        style={{
                                                            display: 'block',
                                                            width: '100%',
                                                            padding: '0.75rem 1rem',
                                                            textAlign: 'left',
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            color: '#d32f2f',
                                                            fontSize: '0.9rem'
                                                        }}
                                                        className="hover:bg-gray-50"
                                                    >
                                                        Remove Student
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
                                        No students found matching "{searchTerm}"
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Students;
