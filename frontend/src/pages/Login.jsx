import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, User, Lock } from 'lucide-react';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      if (user.role === 'teacher' && user.status === 'pending') {
        setError('Your account is pending approval from Admin.');
      } else {
        localStorage.setItem('userRole', user.role);
        localStorage.setItem('userName', user.name);
        navigate('/dashboard');
      }
    } else {
      setError('Invalid credentials');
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
          <h1>Digital<br />Assessment<br />Platform</h1>
          <p>Experience the future of online examinations. Secure, fast, and intelligent assessment for modern education.</p>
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
            <h2>Welcome Back</h2>
            <p className="text-secondary" style={{ color: 'var(--color-text-light)' }}>Please sign in to continue</p>
          </div>

          {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                <input
                  type="text"
                  placeholder="Enter your email"
                  className="input-field"
                  style={{ paddingLeft: '2.5rem' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  className="input-field"
                  style={{ paddingLeft: '2.5rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary login-btn">
              Sign In <ArrowRight size={20} />
            </button>
          </form>

          <div className="login-footer">
            <p>Don't have an account? <Link to="/register" className="text-primary" style={{ fontWeight: 600, cursor: 'pointer' }}>Register Now</Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
