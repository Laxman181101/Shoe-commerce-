"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CustomerDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token || !userData) {
          router.push('/login');
          return;
        }

        setUser(JSON.parse(userData));

        const res = await fetch(`http://${window.location.hostname}:5000/api/orders/my-orders`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json();
        
        if (json.success && json.data) {
          setOrders(json.data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'PENDING': return { bg: 'rgba(255, 165, 0, 0.1)', color: '#ffa500' };
      case 'PROCESSING': return { bg: 'rgba(0, 191, 255, 0.1)', color: '#00bfff' };
      case 'SHIPPED': return { bg: 'rgba(147, 112, 219, 0.1)', color: '#9370db' };
      case 'DELIVERED': return { bg: 'rgba(0, 255, 0, 0.1)', color: '#00ff00' };
      case 'CANCELLED': return { bg: 'rgba(255, 77, 77, 0.1)', color: '#ff4d4d' };
      default: return { bg: 'rgba(136, 136, 136, 0.1)', color: '#888' };
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) return <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#fff' }}>Loading your dashboard...</div>;

  return (
    <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 5%', borderBottom: '1px solid #222', backgroundColor: 'rgba(10, 10, 10, 0.8)', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <Link href="/" style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', textDecoration: 'none', color: '#fff' }}>
          Kicks<span style={{ color: '#ff4500' }}>.</span>
        </Link>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <Link href="/shop" style={{ color: '#aaa', textDecoration: 'none', fontWeight: 600 }}>Shop</Link>
          <Link href="/cart" style={{ color: '#aaa', textDecoration: 'none', fontWeight: 600 }}>Cart</Link>
          <button onClick={handleLogout} style={{ background: 'none', border: '1px solid #ff4d4d', color: '#ff4d4d', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Log Out</button>
        </div>
      </nav>

      {/* Main Layout */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem', display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
        
        {/* Sidebar Profile */}
        <aside style={{ flex: '1 1 300px' }}>
          <div style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '2rem', border: '1px solid #222', position: 'sticky', top: '100px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#ff4500', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2rem', color: '#fff', fontWeight: 'bold', margin: '0 auto 1rem' }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 style={{ textAlign: 'center', fontSize: '1.5rem', marginBottom: '0.5rem' }}>{user?.name}</h2>
            <p style={{ textAlign: 'center', color: '#888', marginBottom: '2rem' }}>{user?.email}</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link href="/dashboard" style={{ padding: '1rem', backgroundColor: 'rgba(255, 69, 0, 0.1)', color: '#ff4500', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                📦 My Orders
              </Link>
              <Link href="/wishlist" style={{ padding: '1rem', color: '#aaa', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#222'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                ❤️ Wishlist
              </Link>
            </div>
          </div>
        </aside>

        {/* Orders List */}
        <div style={{ flex: '2 1 700px' }}>
          <h1 style={{ fontSize: '2.5rem', fontFamily: 'Outfit, sans-serif', marginBottom: '2rem' }}>Order History</h1>
          
          {orders.length === 0 ? (
            <div style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '4rem 2rem', textAlign: 'center', border: '1px solid #222' }}>
              <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>📦</span>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>No orders yet</h3>
              <p style={{ color: '#888', marginBottom: '2rem' }}>You haven't placed any orders. Start exploring our premium collection.</p>
              <Link href="/shop" style={{ backgroundColor: '#ff4500', color: '#fff', padding: '0.8rem 2rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 600 }}>Start Shopping</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {orders.map((order: any) => {
                const statusTheme = getStatusColor(order.status);
                return (
                  <div key={order.id} style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '2rem', border: '1px solid #222' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333', paddingBottom: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <div style={{ color: '#888', fontSize: '0.9rem', marginBottom: '0.3rem' }}>Order #{order.id}</div>
                        <div style={{ fontWeight: 600 }}>{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: '#888', fontSize: '0.9rem', marginBottom: '0.3rem' }}>Total Amount</div>
                        <div style={{ fontWeight: 700, fontSize: '1.2rem', color: '#fff' }}>₹{order.total.toLocaleString('en-IN')}</div>
                      </div>

                      <div style={{ backgroundColor: statusTheme.bg, color: statusTheme.color, padding: '0.5rem 1rem', borderRadius: '20px', fontWeight: 700, fontSize: '0.9rem', letterSpacing: '1px' }}>
                        {order.status}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {order.items.map((item: any) => (
                        <div key={item.id} style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                          <div style={{ width: '80px', height: '80px', backgroundColor: '#0a0a0a', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid #222' }}>
                            {item.product?.imageUrl ? <img src={item.product.imageUrl} alt={item.product.name} style={{ width: '80%', objectFit: 'contain' }} /> : '👟'}
                          </div>
                          <div style={{ flex: 1 }}>
                            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>{item.product?.name || 'Unknown Product'}</h4>
                            <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Qty: {item.quantity}</p>
                          </div>
                          <div style={{ fontWeight: 600, color: '#ff4500' }}>
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #333' }}>
                      <p style={{ color: '#888', fontSize: '0.9rem' }}>
                        <span style={{ color: '#ccc', fontWeight: 600 }}>Delivery Address:</span> {order.address}
                      </p>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
