"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      router.push('/login');
      return;
    }
    
    const user = JSON.parse(userStr);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      alert('Access Denied. Admins only.');
      router.push('/');
      return;
    }

    // Fetch Analytics Data
    fetch(`http://${window.location.hostname}:5000/api/analytics/dashboard`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => res.json())
    .then(json => {
      if (json.success) {
        setStats(json.data);
      } else {
        setError(json.message || 'Failed to load dashboard data');
      }
    })
    .catch(err => {
      setError('Network error. Is the backend running?');
      console.error(err);
    })
    .finally(() => {
      setLoading(false);
    });
  }, [router]);

  if (loading) return <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>Loading Admin Dashboard...</div>;
  if (error) return <div className="container" style={{ padding: '4rem 2rem', color: 'red' }}>{error}</div>;
  if (!stats) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f7fe', color: '#1b2559' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#fff', padding: '2rem 1.5rem', borderRight: '1px solid #e2e8f0' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4318ff', marginBottom: '3rem' }}>Kicks Admin.</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/admin/dashboard" style={{ padding: '0.8rem 1rem', borderRadius: '10px', backgroundColor: '#4318ff', color: '#fff', fontWeight: 600, textDecoration: 'none' }}>📊 Dashboard</Link>
          <Link href="/admin/products" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👟 Products</Link>
          <Link href="/admin/orders" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📦 Orders</Link>
          <Link href="/admin/users" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👥 Users</Link>
          <Link href="/admin/banners" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>🖼️ Banners</Link>
          
          <button 
            onClick={() => { localStorage.clear(); router.push('/login'); }} 
            style={{ marginTop: 'auto', padding: '0.8rem 1rem', borderRadius: '10px', background: 'none', border: '1px solid #ff4d4d', color: '#ff4d4d', cursor: 'pointer', fontWeight: 600 }}
          >
            Log Out
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <p style={{ color: '#707eae', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.2rem' }}>Pages / Dashboard</p>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Main Dashboard</h1>
          </div>
          <div 
            onClick={() => {
              const userStr = localStorage.getItem('user');
              const user = userStr ? JSON.parse(userStr) : null;
              alert(`Logged in as:\nName: ${user?.name}\nRole: ${user?.role}\nEmail: ${user?.email}`);
            }}
            style={{ backgroundColor: '#fff', padding: '0.5rem 1rem', borderRadius: '30px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', cursor: 'pointer', fontWeight: 600 }}
          >
            Admin Profile 👤
          </div>
        </header>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          
          <Link href="/admin/orders" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ backgroundColor: '#f4f7fe', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem' }}>💰</div>
              <div>
                <p style={{ color: '#a3aed1', fontSize: '0.9rem', fontWeight: 500, margin: 0 }}>Earnings</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>₹{stats.overview.totalRevenue.toLocaleString('en-IN')}</h3>
              </div>
            </div>
          </Link>

          <Link href="/admin/orders" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ backgroundColor: '#f4f7fe', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem' }}>📦</div>
              <div>
                <p style={{ color: '#a3aed1', fontSize: '0.9rem', fontWeight: 500, margin: 0 }}>Total Orders</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{stats.overview.totalOrders}</h3>
              </div>
            </div>
          </Link>

          <Link href="/admin/users" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ backgroundColor: '#f4f7fe', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem' }}>👥</div>
              <div>
                <p style={{ color: '#a3aed1', fontSize: '0.9rem', fontWeight: 500, margin: 0 }}>Users</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{stats.overview.totalCustomers}</h3>
              </div>
            </div>
          </Link>

          <Link href="/admin/products" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ backgroundColor: '#f4f7fe', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem' }}>👟</div>
              <div>
                <p style={{ color: '#a3aed1', fontSize: '0.9rem', fontWeight: 500, margin: 0 }}>Total Products</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{stats.overview.totalProducts}</h3>
              </div>
            </div>
          </Link>

        </div>

        {/* Recent Orders Table */}
        <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Recent Orders</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ paddingBottom: '1rem' }}>Order ID</th>
                <th style={{ paddingBottom: '1rem' }}>Customer</th>
                <th style={{ paddingBottom: '1rem' }}>Amount</th>
                <th style={{ paddingBottom: '1rem' }}>Status</th>
                <th style={{ paddingBottom: '1rem' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders && stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((order: any) => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '1rem 0', fontWeight: 600 }}>#{order.id}</td>
                    <td style={{ padding: '1rem 0' }}>{order.user?.name || 'Guest'}</td>
                    <td style={{ padding: '1rem 0', fontWeight: 600 }}>₹{order.total.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '1rem 0' }}>
                      <span style={{ 
                        padding: '0.3rem 0.8rem', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem', 
                        fontWeight: 700,
                        backgroundColor: order.status === 'DELIVERED' ? '#e6fffa' : order.status === 'PENDING' ? '#fffaf0' : '#ebf4ff',
                        color: order.status === 'DELIVERED' ? '#319795' : order.status === 'PENDING' ? '#dd6b20' : '#3182ce'
                      }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0', color: '#a3aed1' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ padding: '1rem 0', textAlign: 'center', color: '#a3aed1' }}>No recent orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
