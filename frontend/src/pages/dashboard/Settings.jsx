import React, { useState } from 'react';
import { User, Bell, Lock, Shield, Save } from 'lucide-react';

import Snackbar from '../../components/Snackbar';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'info' });
    const [formData, setFormData] = useState({
        name: localStorage.getItem('userName') || 'System User',
        email: 'user@eduassess.com',
        currentPassword: '',
        newPassword: '',
        emailNotifs: true,
        pushNotifs: false
    });

    const handleSave = () => {
        // Mock save
        setSnackbar({ open: true, message: 'Settings saved successfully!', type: 'success' });
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '2rem' }}>Account Settings</h2>

            <div style={{ display: 'flex', gap: '2rem' }}>
                {/* Sidebar Tabs */}
                <div className="card" style={{ width: '250px', padding: '1rem 0', alignSelf: 'flex-start', flexShrink: 0 }}>
                    <div
                        onClick={() => setActiveTab('profile')}
                        style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', borderLeft: activeTab === 'profile' ? '3px solid #1a237e' : '3px solid transparent', background: activeTab === 'profile' ? '#f0f4ff' : 'transparent', color: activeTab === 'profile' ? '#1a237e' : '#666', fontWeight: activeTab === 'profile' ? 600 : 400 }}
                    >
                        <User size={18} /> Profile
                    </div>
                    <div
                        onClick={() => setActiveTab('security')}
                        style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', borderLeft: activeTab === 'security' ? '3px solid #1a237e' : '3px solid transparent', background: activeTab === 'security' ? '#f0f4ff' : 'transparent', color: activeTab === 'security' ? '#1a237e' : '#666', fontWeight: activeTab === 'security' ? 600 : 400 }}
                    >
                        <Lock size={18} /> Security
                    </div>
                    <div
                        onClick={() => setActiveTab('notifications')}
                        style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', borderLeft: activeTab === 'notifications' ? '3px solid #1a237e' : '3px solid transparent', background: activeTab === 'notifications' ? '#f0f4ff' : 'transparent', color: activeTab === 'notifications' ? '#1a237e' : '#666', fontWeight: activeTab === 'notifications' ? 600 : 400 }}
                    >
                        <Bell size={18} /> Notifications
                    </div>
                </div>

                {/* Content Area */}
                <div style={{ flex: 1 }}>
                    {activeTab === 'profile' && (
                        <div className="card">
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #f0f0f0' }}>Public Profile</h3>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: '#666' }}>
                                    {formData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Change Avatar</button>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#333' }}>Full Name</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#333' }}>Email Address</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    <Save size={18} style={{ marginRight: '0.5rem' }} /> Save Changes
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="card">
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #f0f0f0' }}>Notification Preferences</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #eee', borderRadius: '0.5rem' }}>
                                    <div>
                                        <p style={{ fontWeight: 500, margin: 0 }}>Email Notifications</p>
                                        <p style={{ fontSize: '0.85rem', color: '#757575', margin: 0 }}>Receive updates about exams and results via email.</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={formData.emailNotifs}
                                        onChange={(e) => setFormData({ ...formData, emailNotifs: e.target.checked })}
                                        style={{ width: '20px', height: '20px' }}
                                    />
                                </label>

                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #eee', borderRadius: '0.5rem' }}>
                                    <div>
                                        <p style={{ fontWeight: 500, margin: 0 }}>Push Notifications</p>
                                        <p style={{ fontSize: '0.85rem', color: '#757575', margin: 0 }}>Receive real-time alerts on your dashboard.</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={formData.pushNotifs}
                                        onChange={(e) => setFormData({ ...formData, pushNotifs: e.target.checked })}
                                        style={{ width: '20px', height: '20px' }}
                                    />
                                </label>
                            </div>

                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    <Save size={18} style={{ marginRight: '0.5rem' }} /> Save Changes
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="card">
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #f0f0f0' }}>Security</h3>

                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#333' }}>Current Password</label>
                                    <input type="password" class="input-field" placeholder="••••••••" />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#333' }}>New Password</label>
                                        <input type="password" class="input-field" placeholder="••••••••" />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#333' }}>Confirm Password</label>
                                        <input type="password" class="input-field" placeholder="••••••••" />
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    <Save size={18} style={{ marginRight: '0.5rem' }} /> Update Password
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <Snackbar
                isOpen={snackbar.open}
                message={snackbar.message}
                type={snackbar.type}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            />
        </div >
    );
};

export default Settings;
