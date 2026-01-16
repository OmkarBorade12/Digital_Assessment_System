import React, { useState, useEffect } from 'react';
import { Check, X, User, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { updateUser } from '../../utils/db';
import { useDataSync } from '../../utils/useCrossTabSync';

const AdminApprovals = () => {
    const [users, setUsers] = useState([]);

    const refreshUsers = () => {
        const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        setUsers(storedUsers);
    };

    useEffect(() => {
        refreshUsers();
    }, []);

    // Listen for changes from other tabs
    useDataSync(refreshUsers);

    const handleAction = (id, action) => {
        const user = users.find(u => u.id === id);
        if (user) {
            const updatedUser = { ...user, status: action === 'approve' ? 'active' : 'rejected' };
            updateUser(updatedUser); // This will broadcast to other tabs
            refreshUsers();
        }
    };

    const pendingTeachers = users.filter(u => u.role === 'teacher' && u.status === 'pending');

    return (
        <div>
            <h2 style={{ color: '#1a237e', marginBottom: '2rem' }}>Teacher Approvals</h2>

            {pendingTeachers.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                    <Shield size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>No pending teacher approvals.</p>
                </div>
            ) : (
                <div className="card">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '1rem' }}>Name</th>
                                <th style={{ padding: '1rem' }}>Email</th>
                                <th style={{ padding: '1rem' }}>Role</th>
                                <th style={{ padding: '1rem' }}>Status</th>
                                <th style={{ padding: '1rem' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingTeachers.map((user) => (
                                <motion.tr
                                    key={user.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    style={{ borderBottom: '1px solid #f5f5f5' }}
                                >
                                    <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={16} /></div>
                                        {user.name}
                                    </td>
                                    <td style={{ padding: '1rem', color: '#555' }}>{user.email}</td>
                                    <td style={{ padding: '1rem' }}><span style={{ padding: '0.25rem 0.5rem', background: '#e3f2fd', color: '#1565c0', borderRadius: 4, fontSize: '0.85rem' }}>{user.role}</span></td>
                                    <td style={{ padding: '1rem' }}><span style={{ padding: '0.25rem 0.5rem', background: '#fff3e0', color: '#ef6c00', borderRadius: 4, fontSize: '0.85rem' }}>Pending</span></td>
                                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            onClick={() => handleAction(user.id, 'approve')}
                                            style={{ background: '#4caf50', color: 'white', border: 'none', padding: '0.5rem', borderRadius: 4, cursor: 'pointer' }}
                                            title="Approve"
                                        >
                                            <Check size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleAction(user.id, 'reject')}
                                            style={{ background: '#f44336', color: 'white', border: 'none', padding: '0.5rem', borderRadius: 4, cursor: 'pointer' }}
                                            title="Reject"
                                        >
                                            <X size={18} />
                                        </button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminApprovals;
