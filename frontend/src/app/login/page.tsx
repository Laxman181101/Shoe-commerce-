"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({ emailOrMobile: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.MouseEvent | React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const apiUrl = `http://${window.location.hostname}:5000/api/auth/login`;
      const payload = {
        emailOrMobile: formData.emailOrMobile.trim(),
        password: formData.password
      };
      
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors && data.errors.length > 0) {
          setError(data.errors[0].message);
        } else {
          setError(data.message || 'Invalid credentials');
        }
        return;
      }

      // Save token to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
      }

      setSuccess(`Welcome back, ${data.data.user.name || 'User'}! Redirecting...`);
      
      // Normally we would redirect here using next/navigation useRouter
      setTimeout(() => {
        if (data.data.user.role === 'SUPER_ADMIN' || data.data.user.role === 'ADMIN' || data.data.user.role === 'DELIVERY_AGENT') {
          window.location.href = '/admin'; // Force full reload to admin dashboard
        } else {
          router.push('/');
        }
      }, 1500);
      
    } catch (err) {
      setError('An error occurred. Make sure the backend is running.');
    }
  };

  return (
    <div className="container">
      <nav className="nav">
        <Link href="/" className="logo">Kicks<span>.</span></Link>
        <div className="nav-links">
          <Link href="/">Home</Link>
        </div>
      </nav>

      <div className="auth-container">
        <div className="auth-card">
          <h1>Welcome Back.</h1>
          <p>Enter your details to access your account.</p>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="error-message" style={{ backgroundColor: 'rgba(0, 255, 0, 0.1)', color: '#00ff00', borderColor: 'rgba(0,255,0,0.3)' }}>{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email or Mobile Number</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="you@example.com or 9876543210"
                required
                value={formData.emailOrMobile}
                onChange={(e) => setFormData({...formData, emailOrMobile: e.target.value.trim()})}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••••"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>

            <button type="submit" className="btn-primary btn-block">Log In</button>
          </form>

          <div className="auth-links" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div>
              <Link href="/forgot-password" style={{ color: '#aaa', fontSize: '0.9rem' }}>Forgot your password?</Link>
            </div>
            <div>
              Don't have an account? <Link href="/signup">Sign up</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
