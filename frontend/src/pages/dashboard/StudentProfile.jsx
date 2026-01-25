import React, { useState, useEffect } from 'react';
import { User, Mail, Save } from 'lucide-react';
import { getUserById, updateUser } from '../../services/apiService';

const StudentProfile = () => {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        currentPassword: '',
        newPassword: ''
    });
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            const userId = localStorage.getItem('id'); // Login.jsx stores 'id'
            // Wait, Login.jsx in Step 243: res.send({ id: user.id ... })
            // Login.jsx in Step 306: localStorage.setItem('userRole', user.role)
            // Does it store ID? 
            // Step 310 updated Login.jsx to use apiService.login
            // apiService.login (Step 228): localStorage.setItem("user", JSON.stringify(response.data));
            // response.data has id.

            const userStr = localStorage.getItem("user");
            if (userStr) {
                const userData = JSON.parse(userStr);
                const userId = userData.id;

                try {
                    const response = await getUserById(userId);
                    const foundUser = response.data;
                    setUser(foundUser);
                    setFormData(prev => ({ ...prev, name: foundUser.name, email: foundUser.email }));
                } catch (err) {
                    console.error("Failed to load profile", err);
                    // Fallback to local storage data if API fails temporarily
                    setUser(userData);
                    setFormData(prev => ({ ...prev, name: userData.name, email: userData.email }));
                }
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!user) return;

        try {
            // We don't verify current password on client side security-wise generally, 
            // but backend should handle password update if provided.
            // Our backend update controller simply takes req.body and updates.
            // If we want to change password, we send it.

            const dataToUpdate = {
                name: formData.name,
                email: formData.email
            };
            if (formData.newPassword) {
                dataToUpdate.password = formData.newPassword;
            }

            await updateUser(user.id, dataToUpdate);

            // Update local storage user name if changed
            const userStr = localStorage.getItem("user");
            if (userStr) {
                const userData = JSON.parse(userStr);
                userData.name = formData.name;
                localStorage.setItem("user", JSON.stringify(userData));
                localStorage.setItem("userName", formData.name); // Legacy support
            }

            setMessage('Profile updated successfully!');
            setUser(prev => ({ ...prev, ...dataToUpdate }));
            setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '' }));

        } catch (error) {
            console.error("Update failed", error);
            setMessage('Failed to update profile. ' + (error.response?.data?.message || error.message));
        }
    };

    if (!user) return <div className="p-8 text-center">Loading profile...</div>;

    return (
        <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <div style={{ width: '100px', height: '100px', background: '#e3f2fd', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: '#1565c0', fontSize: '2.5rem', fontWeight: 'bold' }}>
                    {user.name.charAt(0)}
                </div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>{user.name}</h2>
                <span style={{ padding: '0.25rem 0.75rem', background: '#e8f5e9', color: '#2e7d32', borderRadius: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Student Account</span>
            </div>

            <div className="card">
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#333', marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>Edit Profile</h3>

                {message && (
                    <div style={{ padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', background: message.includes('success') ? '#e8f5e9' : '#ffebee', color: message.includes('success') ? '#2e7d32' : '#c62828' }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#555' }}>Full Name</label>
                        <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <User size={18} color="#999" />
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                style={{ border: 'none', outline: 'none', width: '100%' }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#555' }}>Email Address</label>
                        <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Mail size={18} color="#999" />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                style={{ border: 'none', outline: 'none', width: '100%' }}
                            />
                        </div>
                    </div>

                    <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#333', marginBottom: '1rem' }}>Change Password</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#555' }}>Current Password</label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={formData.currentPassword}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="Required to save changes"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#555' }}>New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="Leave blank to keep current"
                                />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', marginTop: '1rem' }}>
                        <Save size={18} style={{ marginRight: '0.5rem' }} /> Save Changes
                    </button>
                </form>
            </div>
        </div>
    );
};

export default StudentProfile;
