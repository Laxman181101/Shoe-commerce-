"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsProcessing(true);

    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Failed to request reset');
        setIsProcessing(false);
        return;
      }

      // In development, the token is returned.
      if (data.data && data.data.resetToken) {
        alert(`DEV ONLY - Your Reset Token is: ${data.data.resetToken}`);
        console.log("DEV ONLY - Your Reset Token is:", data.data.resetToken);
      }

      setSuccess('Reset token generated! Please check your console or alert.');
      setStep(2);
    } catch (err) {
      setError('Network error. Make sure backend is running.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsProcessing(true);

    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim(), newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Failed to reset password');
        setIsProcessing(false);
        return;
      }

      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err) {
      setError('Network error during reset.');
      setIsProcessing(false);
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
          <h1>Reset Password</h1>
          <p>{step === 1 ? 'Enter your email to receive a reset token.' : 'Enter your reset token and new password.'}</p>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="error-message" style={{ backgroundColor: 'rgba(0, 255, 0, 0.1)', color: '#00ff00', borderColor: 'rgba(0,255,0,0.3)' }}>{success}</div>}

          {step === 1 ? (
            <form onSubmit={handleRequestReset}>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button type="submit" disabled={isProcessing} className="btn-primary btn-block">
                {isProcessing ? 'Requesting...' : 'Get Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>Reset Token</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Paste your reset token here"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <button type="submit" disabled={isProcessing} className="btn-primary btn-block">
                {isProcessing ? 'Resetting...' : 'Update Password'}
              </button>
            </form>
          )}

          <div className="auth-links" style={{ marginTop: '1.5rem' }}>
            Remembered your password? <Link href="/login">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
