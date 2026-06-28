"use client";

import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ backgroundColor: '#141414', padding: '4rem', borderRadius: '24px', textAlign: 'center', border: '1px solid #222', maxWidth: '600px', width: '90%' }}>
        <div style={{ width: '80px', height: '80px', backgroundColor: 'rgba(0, 255, 0, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', border: '2px solid #00ff00' }}>
          <span style={{ fontSize: '3rem' }}>✓</span>
        </div>
        
        <h1 style={{ fontSize: '2.5rem', fontFamily: 'Outfit, sans-serif', marginBottom: '1rem' }}>Order Placed!</h1>
        <p style={{ color: '#aaa', fontSize: '1.2rem', marginBottom: '3rem', lineHeight: '1.6' }}>
          Thank you for choosing Kicks. Your premium sneakers are being prepared for dispatch. You can track the status in your account.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link href="/shop" style={{ backgroundColor: '#ff4500', color: '#fff', padding: '1rem 2rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, border: 'none', fontSize: '1.1rem' }}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
