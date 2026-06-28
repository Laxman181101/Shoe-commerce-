"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const res = await fetch(`http://${window.location.hostname}:5000/api/cart`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      
      if (json.success) {
        setCart(json.data);
      } else {
        setError(json.message || 'Failed to load cart');
      }
    } catch (err) {
      setError('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [router]);

  const updateQuantity = async (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/cart/item/${itemId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ quantity: newQuantity })
      });
      const json = await res.json();
      if (json.success) {
        fetchCart();
      } else {
        alert(json.message);
      }
    } catch (err) {
      alert('Error updating quantity');
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/cart/item/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        fetchCart();
      }
    } catch (err) {
      alert('Error removing item');
    }
  };

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total: number, item: any) => total + (item.product.price * item.quantity), 0);
  };

  if (loading) return <div className="container" style={{ padding: '5rem 2rem', textAlign: 'center', color: '#fff' }}>Loading your cart...</div>;

  return (
    <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 5%', borderBottom: '1px solid #222', backgroundColor: 'rgba(10, 10, 10, 0.8)', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <Link href="/" style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', textDecoration: 'none', color: '#fff' }}>
          Kicks<span style={{ color: '#ff4500' }}>.</span>
        </Link>
        <div style={{ display: 'flex', gap: '2rem' }}>
          <Link href="/" style={{ color: '#aaa', textDecoration: 'none', fontWeight: 600 }}>Home</Link>
          <Link href="/shop" style={{ color: '#aaa', textDecoration: 'none', fontWeight: 600 }}>Shop</Link>
          <Link href="/cart" style={{ color: '#ff4500', textDecoration: 'none', fontWeight: 600 }}>Cart</Link>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>
        <h1 style={{ fontSize: '3rem', fontFamily: 'Outfit, sans-serif', marginBottom: '2rem' }}>Your Cart</h1>

        {error ? (
          <div style={{ backgroundColor: '#1f1f1f', padding: '2rem', borderRadius: '12px', color: '#ff4d4d' }}>{error}</div>
        ) : !cart || !cart.items || cart.items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 2rem', backgroundColor: '#141414', borderRadius: '20px', border: '1px dashed #333' }}>
            <span style={{ fontSize: '4rem', margin: '0 auto 1.5rem', display: 'block' }}>🛍️</span>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Your cart is empty</h2>
            <p style={{ color: '#888', marginBottom: '2rem' }}>Looks like you haven't added any premium kicks to your cart yet.</p>
            <Link href="/shop" style={{ backgroundColor: '#ff4500', color: '#fff', padding: '1rem 2rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Start Shopping <span>→</span>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '3rem', flexDirection: 'row', flexWrap: 'wrap' }}>
            
            {/* Cart Items List */}
            <div style={{ flex: '1 1 600px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {cart.items.map((item: any) => (
                  <div key={item.id} style={{ display: 'flex', backgroundColor: '#141414', borderRadius: '16px', overflow: 'hidden', border: '1px solid #222' }}>
                    
                    <div style={{ width: '150px', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                      {item.product.imageUrl ? (
                        <img src={item.product.imageUrl} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.5))' }} />
                      ) : (
                        <span style={{ fontSize: '3rem' }}>👟</span>
                      )}
                    </div>
                    
                    <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <p style={{ color: '#ff4500', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>{item.product.brand?.name || 'PREMIUM'}</p>
                          <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{item.product.name}</h3>
                        </div>
                        <button onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', padding: '0.5rem', fontSize: '1.2rem' }}>
                          🗑️
                        </button>
                      </div>
                      
                      <div style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>
                        ₹{item.product.price.toLocaleString('en-IN')}
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#222', borderRadius: '8px', padding: '0.3rem' }}>
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '0.5rem 0.8rem', display: 'flex', fontSize: '1.2rem', fontWeight: 'bold' }}>-</button>
                          <span style={{ width: '30px', textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '0.5rem 0.8rem', display: 'flex', fontSize: '1.2rem', fontWeight: 'bold' }}>+</button>
                        </div>
                        <span style={{ color: '#888', fontSize: '0.9rem' }}>Total: ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div style={{ flex: '1 1 350px' }}>
              <div style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '2rem', border: '1px solid #222', position: 'sticky', top: '100px' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontFamily: 'Outfit, sans-serif' }}>Order Summary</h2>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: '#aaa' }}>
                  <span>Subtotal ({cart.items.length} items)</span>
                  <span>₹{calculateTotal().toLocaleString('en-IN')}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', color: '#aaa' }}>
                  <span>Shipping</span>
                  <span style={{ color: '#00ff00' }}>Free</span>
                </div>
                
                <div style={{ borderTop: '1px solid #333', margin: '1.5rem 0' }}></div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '1.2rem', fontWeight: 700 }}>
                  <span>Total</span>
                  <span style={{ color: '#ff4500' }}>₹{calculateTotal().toLocaleString('en-IN')}</span>
                </div>
                
                <button onClick={() => router.push('/checkout')} style={{ width: '100%', backgroundColor: '#ff4500', color: '#fff', padding: '1rem', borderRadius: '8px', border: 'none', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(255,69,0,0.3)' }}>
                  Proceed to Checkout <span>→</span>
                </button>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
