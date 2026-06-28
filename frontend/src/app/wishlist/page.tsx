"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function WishlistPage() {
  const router = useRouter();
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [addingToCartId, setAddingToCartId] = useState<number | null>(null);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token || !userData) {
          router.push('/login');
          return;
        }

        setUser(JSON.parse(userData));

        const res = await fetch(`http://${window.location.hostname}:5000/api/wishlist`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json();
        
        if (json.success && json.data) {
          setWishlist(json.data.items || []);
        }
      } catch (err) {
        console.error('Error fetching wishlist:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [router]);

  const removeFromWishlist = async (productId: number) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/wishlist/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setWishlist(prev => prev.filter(item => item.product.id !== productId));
      }
    } catch (err) {
      alert('Network error removing from wishlist');
    }
  };

  const addToCart = async (productId: number) => {
    try {
      setAddingToCartId(productId);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity: 1 })
      });
      const json = await res.json();
      if (json.success) {
        // Remove from wishlist after adding to cart
        await removeFromWishlist(productId);
        alert('Added to cart successfully!');
      } else {
        alert(json.message || 'Error adding to cart');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setAddingToCartId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) return <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#fff' }}>Loading your wishlist...</div>;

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
              <Link href="/dashboard" style={{ padding: '1rem', color: '#aaa', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#222'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                📦 My Orders
              </Link>
              <Link href="/wishlist" style={{ padding: '1rem', backgroundColor: 'rgba(255, 69, 0, 0.1)', color: '#ff4500', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                ❤️ Wishlist
              </Link>
            </div>
          </div>
        </aside>

        {/* Wishlist Grid */}
        <div style={{ flex: '2 1 700px' }}>
          <h1 style={{ fontSize: '2.5rem', fontFamily: 'Outfit, sans-serif', marginBottom: '2rem' }}>My Wishlist</h1>
          
          {wishlist.length === 0 ? (
            <div style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '4rem 2rem', textAlign: 'center', border: '1px solid #222' }}>
              <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>❤️</span>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Your wishlist is empty</h3>
              <p style={{ color: '#888', marginBottom: '2rem' }}>Save items you love here and buy them later.</p>
              <Link href="/shop" style={{ backgroundColor: '#ff4500', color: '#fff', padding: '0.8rem 2rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 600 }}>Explore Products</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {wishlist.map((item: any) => (
                <div key={item.id} style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '1.5rem', border: '1px solid #222', position: 'relative', display: 'flex', flexDirection: 'column' }}>
                  
                  <button onClick={() => removeFromWishlist(item.product.id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(255, 255, 255, 0.1)', border: 'none', width: '30px', height: '30px', borderRadius: '50%', color: '#fff', cursor: 'pointer', zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    ✕
                  </button>

                  <div style={{ height: '200px', backgroundColor: '#0a0a0a', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '1.5rem', padding: '1rem' }}>
                    {item.product.imageUrl ? <img src={item.product.imageUrl} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: '4rem' }}>👟</span>}
                  </div>
                  
                  <div style={{ color: '#ff4500', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    {item.product.brand?.name || 'PREMIUM'}
                  </div>
                  
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{item.product.name}</h3>
                  
                  <div style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.5rem' }}>
                    ₹{item.product.price.toLocaleString('en-IN')}
                  </div>
                  
                  <div style={{ marginTop: 'auto' }}>
                    <button 
                      onClick={() => addToCart(item.product.id)}
                      disabled={addingToCartId === item.product.id || item.product.stock === 0}
                      style={{ width: '100%', backgroundColor: item.product.stock === 0 ? '#333' : '#ff4500', color: item.product.stock === 0 ? '#888' : '#fff', padding: '1rem', borderRadius: '8px', border: 'none', fontWeight: 600, cursor: item.product.stock === 0 ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
                    >
                      {item.product.stock === 0 ? 'Out of Stock' : addingToCartId === item.product.id ? 'Adding...' : 'Move to Cart'}
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
