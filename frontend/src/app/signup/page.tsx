"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Signup() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: '', mobileNumber: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  const handleSubmit = async (e: React.MouseEvent | React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const apiUrl = `http://${window.location.hostname}:5000/api/auth/signup`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setError(data.errors[0].message); // Zod validation error
        } else {
          setError(data.message || 'Signup failed');
        }
        return;
      }

      // DEV ONLY: Show OTP in alert since we don't have SMS/Email gateway yet
      const receivedOtp = data.data?.otp || data.otp;
      if (receivedOtp) {
        alert(`DEV ONLY - Your OTP is: ${receivedOtp}`);
        console.log("DEV ONLY - Your OTP is:", receivedOtp);
      }

      setSuccess('OTP sent successfully! (Check your console/alert)');
      setOtpSent(true);
    } catch (err) {
      setError('An error occurred. Make sure the backend is running.');
    }
  };

  const handleVerifyOtp = async (e: React.MouseEvent | React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const apiUrl = `http://${window.location.hostname}:5000/api/auth/verify-otp`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrMobile: formData.email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'OTP verification failed');
        return;
      }

      setSuccess('Account verified successfully! You can now log in.');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err) {
      setError('An error occurred during verification.');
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
          <h1>Join Kicks.</h1>
          <p>Create an account to track orders and shop faster.</p>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="error-message" style={{ backgroundColor: 'rgba(0, 255, 0, 0.1)', color: '#00ff00', borderColor: 'rgba(0,255,0,0.3)' }}>{success}</div>}

          {!otpSent ? (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="John Doe"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Mobile Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="9876543210"
                  required
                  minLength={10}
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Mobile number must be exactly 10 digits"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({...formData, mobileNumber: e.target.value.replace(/\D/g, '')})}
                />
              </div>
              
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="you@example.com"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>

              <button type="button" onClick={handleSubmit} className="btn-primary btn-block">Get OTP</button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <div className="form-group">
                <label>Enter 6-digit OTP</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="123456"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
              <button type="button" onClick={handleVerifyOtp} className="btn-primary btn-block">Verify OTP</button>
            </form>
          )}

          <div className="auth-links">
            Already have an account? <Link href="/login">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
