import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, User, Lock, Mail, Award } from 'lucide-react';
import './Login.css';
import { register } from '../services/apiService';
import Snackbar from '../components/Snackbar';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student',
        qualification: ''
    });
    const [success, setSuccess] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'info' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            await register(
                formData.name,
                formData.email,
                formData.password,
                formData.role,
                formData.qualification
            );

            setSuccess(formData.role === 'teacher'
                ? 'Registration successful! Please wait for Admin approval.'
                : 'Registration successful! You can now login.');

            setSnackbar({
                open: true,
                message: formData.role === 'teacher' ? 'Registration successful! Please wait for approval.' : 'Registration successful!',
                type: 'success'
            });

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (error) {
            setSnackbar({
                open: true,
                message: error.response?.data?.message || 'Registration failed. Please try again.',
                type: 'error'
            });
        }
    };

    return (
        <div className="login-page">
            <motion.div
                className="login-left"
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <div className="branding">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <BookOpen size={64} color="#ffb300" style={{ marginBottom: '1.5rem' }} />
                    </motion.div>
                    <h1>Join<br />EduAssess</h1>
                    <p>Create your account today. Start your journey with the most advanced assessment platform.</p>
                </div>
            </motion.div>

            <div className="login-right">
                <motion.div
                    className="auth-card"
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                >
                    <div className="auth-header">
                        <h2>Create Account</h2>
                        <p className="text-secondary" style={{ color: 'var(--color-text-light)' }}>Register as a new user</p>
                    </div>

                    {success ? (
                        <div style={{ padding: '1rem', background: '#e8f5e9', color: '#2e7d32', borderRadius: '0.5rem', textAlign: 'center' }}>
                            {success}
                        </div>
                    ) : (
                        <form onSubmit={handleRegister}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                                    <input name="name" type="text" placeholder="Enter your full name" className="input-field" style={{ paddingLeft: '2.5rem' }} onChange={handleChange} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Email Address</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                                    <input name="email" type="email" placeholder="Enter your email" className="input-field" style={{ paddingLeft: '2.5rem' }} onChange={handleChange} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                                    <input name="password" type="password" placeholder="Create a password" className="input-field" style={{ paddingLeft: '2.5rem' }} onChange={handleChange} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Register As</label>
                                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                    <button
                                        type="button"
                                        className={`btn ${formData.role === 'student' ? 'btn-primary' : ''}`}
                                        style={{ border: formData.role === 'student' ? 'none' : '1px solid #ddd', flex: 1, color: formData.role === 'student' ? 'white' : '#555' }}
                                        onClick={() => setFormData({ ...formData, role: 'student' })}
                                    >Student</button>
                                    <button
                                        type="button"
                                        className={`btn ${formData.role === 'teacher' ? 'btn-primary' : ''}`}
                                        style={{ border: formData.role === 'teacher' ? 'none' : '1px solid #ddd', flex: 1, color: formData.role === 'teacher' ? 'white' : '#555' }}
                                        onClick={() => setFormData({ ...formData, role: 'teacher' })}
                                    >Teacher</button>
                                </div>
                            </div>

                            {formData.role === 'teacher' && (
                                <div className="form-group">
                                    <label>Qualification <span style={{ color: 'red' }}>*</span></label>
                                    <div style={{ position: 'relative' }}>
                                        <Award size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                                        <input
                                            name="qualification"
                                            type="text"
                                            placeholder="Enter your highest qualification"
                                            className="input-field"
                                            style={{ paddingLeft: '2.5rem' }}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            <button type="submit" className="btn btn-primary login-btn">
                                Register <ArrowRight size={20} />
                            </button>
                        </form>
                    )}

                    <div className="login-footer">
                        <p>Already have an account? <Link to="/login" className="text-primary" style={{ fontWeight: 600, cursor: 'pointer' }}>Login Now</Link></p>
                    </div>
                </motion.div>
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

export default Register;
