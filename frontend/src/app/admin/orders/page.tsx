"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return router.push('/login');

      const res = await fetch(`http://${window.location.hostname}:5000/api/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      
      if (json.success) {
        setOrders(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [router]);

  const updateOrderStatus = async (orderId: number, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      
      const json = await res.json();
      if (json.success) {
        alert('Order status updated!');
        fetchOrders(); // Refresh table
      } else {
        alert(json.message || 'Failed to update status');
      }
    } catch (err) {
      alert('Network error while updating status');
    }
  };

  if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading orders...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f7fe', color: '#1b2559' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#fff', padding: '2rem 1.5rem', borderRight: '1px solid #e2e8f0' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4318ff', marginBottom: '3rem' }}>Kicks Admin.</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/admin/dashboard" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📊 Dashboard</Link>
          <Link href="/admin/products" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👟 Products</Link>
          <Link href="/admin/orders" style={{ padding: '0.8rem 1rem', borderRadius: '10px', backgroundColor: '#4318ff', color: '#fff', fontWeight: 600, textDecoration: 'none' }}>📦 Orders</Link>
          <Link href="/admin/users" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👥 Users</Link>
          <Link href="/admin/banners" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>🖼️ Banners</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <p style={{ color: '#707eae', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.2rem' }}>Pages / Orders</p>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Manage Orders</h1>
          </div>
        </header>

        {/* Orders Table */}
        <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ paddingBottom: '1rem' }}>Order ID</th>
                <th style={{ paddingBottom: '1rem' }}>Customer & Address</th>
                <th style={{ paddingBottom: '1rem' }}>Items</th>
                <th style={{ paddingBottom: '1rem' }}>Total Amount</th>
                <th style={{ paddingBottom: '1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem 0', textAlign: 'center', color: '#a3aed1' }}>No orders found.</td>
                </tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '1.5rem 0', fontWeight: 700, color: '#4318ff', verticalAlign: 'top' }}>
                      #{order.id}<br/>
                      <span style={{ fontSize: '0.8rem', color: '#a3aed1', fontWeight: 500 }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </td>
                    
                    <td style={{ padding: '1.5rem 0', verticalAlign: 'top', maxWidth: '250px' }}>
                      <div style={{ fontWeight: 600 }}>{order.user?.name || 'Guest User'}</div>
                      <div style={{ fontSize: '0.85rem', color: '#a3aed1', marginTop: '0.3rem' }}>{order.user?.email || 'N/A'}</div>
                      <div style={{ fontSize: '0.85rem', color: '#707eae', marginTop: '0.5rem', lineHeight: '1.4' }}>{order.address}</div>
                    </td>
                    
                    <td style={{ padding: '1.5rem 0', verticalAlign: 'top', fontSize: '0.9rem' }}>
                      <ul style={{ paddingLeft: '1rem', margin: 0, color: '#1b2559' }}>
                        {order.items?.map((item: any) => (
                          <li key={item.id} style={{ marginBottom: '0.3rem' }}>
                            {item.quantity}x {item.product?.name || 'Unknown'} <span style={{ color: '#a3aed1' }}>(₹{item.price})</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    
                    <td style={{ padding: '1.5rem 0', verticalAlign: 'top', fontWeight: 700, fontSize: '1.1rem' }}>
                      ₹{order.total.toLocaleString('en-IN')}
                    </td>
                    
                    <td style={{ padding: '1.5rem 0', verticalAlign: 'top' }}>
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        style={{
                          padding: '0.5rem 1rem',
                          borderRadius: '10px',
                          border: 'none',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          cursor: 'pointer',
                          backgroundColor: order.status === 'DELIVERED' ? '#e6fffa' : order.status === 'CANCELLED' ? '#fff5f5' : '#ebf4ff',
                          color: order.status === 'DELIVERED' ? '#319795' : order.status === 'CANCELLED' ? '#e53e3e' : '#3182ce',
                          outline: 'none'
                        }}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
