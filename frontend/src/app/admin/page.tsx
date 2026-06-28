"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminIndex() {
  const router = useRouter();

  useEffect(() => {
    // Redirect the old /admin page to the new /admin/dashboard
    router.replace('/admin/dashboard');
  }, [router]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f7fe', color: '#1b2559' }}>
      <p style={{ fontWeight: 600, fontSize: '1.2rem' }}>Redirecting to New Dashboard...</p>
    </div>
  );
}
