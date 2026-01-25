import React, { useState, useEffect } from 'react';
import { Check, X, User, Shield, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { getUsers, updateUser, deleteUser } from '../../services/apiService';

const AdminApprovals = () => {
    const [users, setUsers] = useState([]);

    const [error, setError] = useState(null);

    const refreshUsers = async () => {
        try {
            setError(null);
            const response = await getUsers(); // Get all users
            const allUsers = response.data;
            // distinct view for Pending vs All can be useful, but for now let's show pending at top
            const teachers = allUsers.filter(u => u.role === 'teacher');
            // Sort: Pending first, then by date (if we had createdAt, assuming id is somewhat time-based or random)
            teachers.sort((a, b) => {
                if (a.status === 'pending' && b.status !== 'pending') return -1;
                if (a.status !== 'pending' && b.status === 'pending') return 1;
                return 0;
            });
            setUsers(teachers);
        } catch (error) {
            console.error("Failed to fetch approvals", error);
            setError("Failed to load teachers. " + (error.response?.data?.message || error.message));
        }
    };

    useEffect(() => {
        refreshUsers();
    }, []);

    const handleAction = async (id, action) => {
        try {
            if (action === 'delete') {
                await deleteUser(id);
            } else {
                await updateUser(id, { status: action === 'approve' || action === 'activate' ? 'active' : 'inactive' });
            }
            refreshUsers();
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status");
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: '#1a237e', margin: 0 }}>Teacher Management</h2>
                <button onClick={refreshUsers} style={{ padding: '0.5rem 1rem', background: '#e3f2fd', color: '#1565c0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Refresh List</button>
            </div>

            {error && (
                <div style={{ padding: '1rem', background: '#ffebee', color: '#c62828', borderRadius: '4px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <X size={18} /> {error}
                </div>
            )}

            {users.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                    <Shield size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>No teachers found.</p>
                </div>
            ) : (
                <div className="card">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '1rem' }}>Name</th>
                                <th style={{ padding: '1rem' }}>Email</th>
                                <th style={{ padding: '1rem' }}>Qualification</th>
                                <th style={{ padding: '1rem' }}>Status</th>
                                <th style={{ padding: '1rem' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <motion.tr
                                    key={user.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    style={{ borderBottom: '1px solid #f5f5f5', background: user.status === 'pending' ? '#fffde7' : 'transparent' }}
                                >
                                    <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={16} /></div>
                                        <div>
                                            <div style={{ fontWeight: 600 }}>{user.name}</div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem', color: '#555' }}>{user.email}</td>
                                    <td style={{ padding: '1rem', color: '#555' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Award size={14} /> {user.qualification || 'N/A'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            background: user.status === 'active' ? '#e8f5e9' : user.status === 'pending' ? '#fff3e0' : '#ffebee',
                                            color: user.status === 'active' ? '#2e7d32' : user.status === 'pending' ? '#ef6c00' : '#c62828',
                                            borderRadius: 4,
                                            fontSize: '0.85rem',
                                            fontWeight: 500,
                                            textTransform: 'capitalize'
                                        }}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                                        {user.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleAction(user.id, 'approve')}
                                                    style={{ background: '#4caf50', color: 'white', border: 'none', padding: '0.5rem', borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                    title="Approve"
                                                >
                                                    <Check size={16} /> Approve
                                                </button>
                                                <button
                                                    onClick={() => handleAction(user.id, 'delete')}
                                                    style={{ background: '#f44336', color: 'white', border: 'none', padding: '0.5rem', borderRadius: 4, cursor: 'pointer' }}
                                                    title="Reject & Remove"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </>
                                        )}
                                        {user.status === 'active' && (
                                            <button
                                                onClick={() => handleAction(user.id, 'deactivate')}
                                                style={{ background: '#e0e0e0', color: '#333', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.85rem' }}
                                            >
                                                Deactivate
                                            </button>
                                        )}
                                        {user.status === 'inactive' && (
                                            <button
                                                onClick={() => handleAction(user.id, 'activate')}
                                                style={{ background: '#4caf50', color: 'white', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.85rem' }}
                                            >
                                                Activate
                                            </button>
                                        )}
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
