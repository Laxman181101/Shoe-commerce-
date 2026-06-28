"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Shop() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [productTypes, setProductTypes] = useState<any[]>([]);
  
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [wishlistProductIds, setWishlistProductIds] = useState<number[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
    
    if (token) {
      // Fetch wishlist to know which items are already liked
      fetch(`http://${window.location.hostname}:5000/api/wishlist`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          const ids = (json.data.items || []).map((item: any) => item.productId);
          setWishlistProductIds(ids);
        }
      })
      .catch(err => console.error('Error fetching wishlist', err));
    }

    // Fetch Product Types
    fetch(`http://${window.location.hostname}:5000/api/product-types`)
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          setProductTypes(json.data);
        }
      })
      .catch(err => console.error('Error fetching types', err));
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `http://${window.location.hostname}:5000/api/products?`;
      if (search) url += `search=${search}&`;
      if (brandFilter) url += `brand=${brandFilter}&`;
      if (categoryFilter) url += `type=${categoryFilter}&`;
      if (genderFilter) url += `gender=${genderFilter}&`;

      const res = await fetch(url);
      const json = await res.json();
      if (res.ok) {
        setProducts(json.data || []);
      }
    } catch (err) {
      console.error('Error fetching products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, brandFilter, categoryFilter, genderFilter]);

  const addToCart = async (product: any) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to add items to your cart.');
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: product.id, quantity: 1 })
      });
      const json = await res.json();
      if (res.ok) {
        router.push('/cart');
      } else {
        alert(json.message || 'Failed to add to cart');
      }
    } catch (err) {
      alert('Network error while adding to cart');
    }
  };

  return (
    <div className="container">
      <nav className="nav">
        <Link href="/" className="logo">Kicks<span>.</span></Link>
        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/shop" style={{ color: 'var(--text-main)' }}>Shop</Link>
          {isLoggedIn ? (
            <div 
              style={{ position: 'relative', display: 'inline-block' }} 
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              <span style={{ cursor: 'pointer', fontWeight: 600 }}>👤 Account ▼</span>
              {showDropdown && (
                <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0', minWidth: '150px', zIndex: 50, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                  <Link href="/dashboard" style={{ display: 'block', padding: '0.5rem 1rem', color: 'var(--text-main)', textDecoration: 'none' }}>📦 My Orders</Link>
                  <Link href="/wishlist" style={{ display: 'block', padding: '0.5rem 1rem', color: 'var(--text-main)', textDecoration: 'none' }}>❤️ Wishlist</Link>
                  <div style={{ borderTop: '1px solid var(--border)', margin: '0.5rem 0' }}></div>
                  <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.reload(); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '0.5rem 1rem', background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontWeight: 600 }}>Log Out</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">Login</Link>
          )}
          <Link href="/cart">Cart 🛒</Link>
        </div>
      </nav>

      <header className="hero" style={{ minHeight: '30vh' }}>
        <h1 className="title-xl" style={{ fontSize: '4rem' }}>Our Collection</h1>
      </header>

      <div className="shop-layout" style={{ display: 'flex', gap: '2rem', marginBottom: '5rem' }}>
        {/* Sidebar Filters */}
        <aside style={{ flex: '0 0 250px' }}>
          <div style={{ position: 'sticky', top: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent)' }}>Filters</h3>
            
            <div className="form-group">
              <label>Search</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search shoes..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label>Brand</label>
              <select 
                className="form-control"
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
              >
                <option value="">All Brands</option>
                <option value="Nike">Nike</option>
                <option value="Adidas">Adidas</option>
                <option value="Puma">Puma</option>
              </select>
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label>Category (Product Type)</label>
              <select 
                className="form-control"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                {productTypes.map(pt => (
                  <option key={pt.id} value={pt.name}>{pt.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label>Gender</label>
              <select 
                className="form-control"
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
              >
                <option value="">All Genders</option>
                <option value="MEN">Men</option>
                <option value="WOMEN">Women</option>
                <option value="KIDS">Kids</option>
                <option value="UNISEX">Unisex</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <main style={{ flex: 1 }}>
          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading premium kicks...</p>
          ) : products.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No shoes found matching your filters.</p>
          ) : (
            <div className="product-grid" style={{ marginTop: 0 }}>
              {products.map((product: any) => (
                <div key={product.id} className="product-card">
                  <Link href={`/shop/${product.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                    <div className="product-image-placeholder" style={{ backgroundColor: 'transparent', padding: '1rem', height: '200px' }}>
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      ) : (
                        '👟'
                      )}
                    </div>
                    <div className="product-brand" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.3rem', fontWeight: 600 }}>
                      {product.brand?.name || product.type?.name || 'Premium'}
                    </div>
                    <h3 className="product-name" style={{ fontSize: '1.1rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.5rem', fontWeight: 600, transition: 'color 0.2s' }} onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent)'} onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
                      {product.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.2rem', marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fff' }}>
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                        ₹{Math.round(product.price * 2.5).toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontSize: '0.9rem', color: '#4ade80', fontWeight: 700 }}>
                        60% off
                      </span>
                    </div>
                    {product.sizes && product.sizes.length > 0 && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                        Size {product.sizes.join(', ')}
                      </div>
                    )}
                  </Link>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => addToCart(product)} className="btn-primary" style={{ flex: 1 }}>Add to Cart</button>
                    <button 
                      className="btn-primary" 
                      style={{ background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '0.5rem 1rem', fontSize: '1.2rem' }}
                      onClick={async () => {
                        const token = localStorage.getItem('token');
                        if (!token) return alert('Please login to use wishlist');
                        
                        const isLiked = wishlistProductIds.includes(product.id);
                        try {
                          if (isLiked) {
                            // Remove from wishlist
                            const res = await fetch(`http://${window.location.hostname}:5000/api/wishlist/${product.id}`, {
                              method: 'DELETE',
                              headers: { 'Authorization': `Bearer ${token}` }
                            });
                            if (res.ok) {
                              setWishlistProductIds(prev => prev.filter(id => id !== product.id));
                            }
                          } else {
                            // Add to wishlist
                            const res = await fetch(`http://${window.location.hostname}:5000/api/wishlist`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                              body: JSON.stringify({ productId: product.id })
                            });
                            if (res.ok) {
                              setWishlistProductIds(prev => [...prev, product.id]);
                            } else {
                              alert((await res.json()).message || 'Failed to add to wishlist');
                            }
                          }
                        } catch (e) { alert('Network error'); }
                      }}
                      title={wishlistProductIds.includes(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      {wishlistProductIds.includes(product.id) ? '❤️' : '♡'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
