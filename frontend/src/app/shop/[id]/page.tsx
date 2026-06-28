"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';

export default function ProductDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const [prodRes, revRes] = await Promise.all([
          fetch(`http://${window.location.hostname}:5000/api/products/${params.id}`),
          fetch(`http://${window.location.hostname}:5000/api/reviews/product/${params.id}`)
        ]);
        
        const prodJson = await prodRes.json();
        const revJson = await revRes.json();
        
        if (prodJson.success) setProduct(prodJson.data);
        if (revJson.success) setReviews(revJson.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [params.id]);

  const addToCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      if (!selectedSize && product?.sizes && product.sizes.length > 0) {
        setSizeError(true);
        alert('Please select a size first to add to cart.');
        return;
      }
      setSizeError(false);

      setAddingToCart(true);
      const res = await fetch(`http://${window.location.hostname}:5000/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: product.id, quantity: 1 })
      });
      const json = await res.json();
      if (json.success) {
        alert('Added to cart successfully!');
      } else {
        alert(json.message || 'Error adding to cart');
      }
    } catch (err) {
      alert('Network error adding to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const buyNow = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      if (!selectedSize && product?.sizes && product.sizes.length > 0) {
        setSizeError(true);
        alert('Please select a size first before buying.');
        return;
      }
      setSizeError(false);

      setBuyingNow(true);
      const res = await fetch(`http://${window.location.hostname}:5000/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: product.id, quantity: 1 })
      });
      const json = await res.json();
      if (json.success) {
        router.push('/checkout');
      } else {
        alert(json.message || 'Error processing request');
        setBuyingNow(false);
      }
    } catch (err) {
      alert('Network error while buying');
      setBuyingNow(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return alert('Please login to leave a review.');

    setIsSubmittingReview(true);
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ productId: product.id, rating: newReview.rating, comment: newReview.comment })
      });
      const json = await res.json();
      
      if (res.ok && json.success) {
        alert('Review added successfully!');
        setNewReview({ rating: 5, comment: '' });
        // Refetch reviews
        const revRes = await fetch(`http://${window.location.hostname}:5000/api/reviews/product/${params.id}`);
        const revJson = await revRes.json();
        if (revJson.success) setReviews(revJson.data);
      } else {
        alert(json.message || 'Error submitting review');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const avgRating = reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 'New';

  if (loading) return <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', color: '#fff', padding: '5rem', textAlign: 'center' }}>Loading product details...</div>;
  if (!product) return <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', color: '#fff', padding: '5rem', textAlign: 'center' }}>Product not found.</div>;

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
          <Link href="/cart" style={{ color: '#aaa', textDecoration: 'none', fontWeight: 600 }}>Cart</Link>
        </div>
      </nav>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem', display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
        
        {/* Left Side: Image */}
        <div 
          style={{ flex: '1 1 500px', backgroundColor: '#141414', borderRadius: '24px', padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid #222', minHeight: '500px', position: 'relative', overflow: 'hidden', cursor: 'zoom-in' }}
          onDoubleClick={() => setIsZoomed(true)}
        >
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="product-detail-image"
              style={{ 
                width: '100%', 
                maxHeight: '400px', 
                objectFit: 'contain', 
                filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))',
                transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
              }} 
            />
          ) : (
            <span style={{ fontSize: '8rem' }}>👟</span>
          )}
          <style jsx>{`
            .product-detail-image:hover {
              transform: scale(1.08);
            }
          `}</style>
        </div>

        {/* Right Side: Details */}
        <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <p style={{ color: '#ff4500', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1rem' }}>
            {product.brand?.name || 'Premium Brand'}
          </p>
          <h1 style={{ fontSize: '3.5rem', fontFamily: 'Outfit, sans-serif', marginBottom: '0.5rem', lineHeight: '1.1' }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ backgroundColor: '#ff4500', padding: '0.3rem 0.8rem', borderRadius: '20px', fontWeight: 700, fontSize: '0.9rem' }}>
              ⭐ {avgRating}
            </div>
            <span style={{ color: '#888', fontSize: '0.9rem' }}>({reviews.length} reviews)</span>
          </div>

          <p style={{ fontSize: '1.2rem', color: '#888', marginBottom: '2rem', lineHeight: '1.6' }}>
            {product.description || 'Step into the future with our premium collection. Designed for ultimate comfort and unparalleled street style.'}
          </p>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#fff' }}>
              ₹{product.price.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '1.5rem', color: '#666', textDecoration: 'line-through', fontWeight: 600 }}>
              ₹{Math.round(product.price * 1.3).toLocaleString('en-IN')}
            </div>
            <div style={{ backgroundColor: 'rgba(255, 69, 0, 0.1)', color: '#ff4500', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: 800, fontSize: '0.9rem', letterSpacing: '1px' }}>
              30% OFF
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <div style={{ fontSize: '0.9rem', color: '#aaa', marginBottom: '0.5rem', fontWeight: 600 }}>AVAILABILITY</div>
            {product.stock > 10 ? (
              <span style={{ color: '#00ff00', fontWeight: 700, backgroundColor: 'rgba(0,255,0,0.1)', padding: '0.5rem 1rem', borderRadius: '8px' }}>In Stock ({product.stock} items)</span>
            ) : product.stock > 0 ? (
              <span style={{ color: '#ff4500', fontWeight: 700, backgroundColor: 'rgba(255,69,0,0.1)', padding: '0.5rem 1rem', borderRadius: '8px' }}>Low Stock ({product.stock} items left)</span>
            ) : (
              <span style={{ color: '#ff4d4d', fontWeight: 700, backgroundColor: 'rgba(255,77,77,0.1)', padding: '0.5rem 1rem', borderRadius: '8px' }}>Out of Stock</span>
            )}
          </div>

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 600, color: sizeError ? '#ff4d4d' : '#fff' }}>
                  Select Size {sizeError && '(Required)'}
                </span>
                <span style={{ color: '#ff4500', fontSize: '0.9rem', cursor: 'pointer', fontWeight: 600 }}>Size Guide</span>
              </div>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {product.sizes.map((size: number) => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '12px',
                      backgroundColor: selectedSize === size ? '#ff4500' : 'transparent',
                      border: selectedSize === size ? '2px solid #ff4500' : sizeError ? '2px solid #ff4d4d' : '2px solid #333',
                      color: selectedSize === size ? '#fff' : '#aaa',
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && <p style={{ color: '#ff4d4d', fontSize: '0.9rem', marginTop: '0.5rem' }}>Please select a size to proceed.</p>}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <button 
              onClick={addToCart}
              disabled={product.stock === 0 || addingToCart || buyingNow}
              style={{ 
                flex: 1,
                backgroundColor: product.stock === 0 ? '#333' : 'transparent', 
                color: product.stock === 0 ? '#888' : '#ff4500', 
                padding: '1.2rem 2rem', 
                borderRadius: '12px', 
                border: product.stock === 0 ? 'none' : '2px solid #ff4500', 
                fontSize: '1.1rem', 
                fontWeight: 700, 
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.8rem',
                transition: 'all 0.3s',
              }}
            >
              <span>{product.stock === 0 ? 'Out of Stock' : addingToCart ? 'Adding...' : 'Add To Cart'}</span>
              <span style={{ fontSize: '1.3rem' }}>🛒</span>
            </button>

            <button 
              onClick={buyNow}
              disabled={product.stock === 0 || addingToCart || buyingNow}
              style={{ 
                flex: 1,
                backgroundColor: product.stock === 0 ? '#333' : '#ff4500', 
                color: product.stock === 0 ? '#888' : '#fff', 
                padding: '1.2rem 2rem', 
                borderRadius: '12px', 
                border: 'none', 
                fontSize: '1.1rem', 
                fontWeight: 700, 
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.8rem',
                boxShadow: product.stock === 0 ? 'none' : '0 10px 30px rgba(255,69,0,0.4)',
                transition: 'all 0.3s',
              }}
            >
              <span>{product.stock === 0 ? 'Out of Stock' : buyingNow ? 'Processing...' : 'Buy Now'}</span>
              <span style={{ fontSize: '1.3rem' }}>⚡</span>
            </button>
          </div>

          {/* Premium Info Blocks */}
          <div style={{ borderTop: '1px solid #222', paddingTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#141414', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.2rem' }}>🚚</div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem' }}>Free Standard Delivery</h4>
                <p style={{ margin: 0, color: '#888', fontSize: '0.85rem' }}>Arrives in 3-5 business days</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#141414', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.2rem' }}>🔄</div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem' }}>Hassle-Free Returns</h4>
                <p style={{ margin: 0, color: '#888', fontSize: '0.85rem' }}>Return within 14 days of delivery</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#141414', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.2rem' }}>🛡️</div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem' }}>100% Authentic Quality</h4>
                <p style={{ margin: 0, color: '#888', fontSize: '0.85rem' }}>Certified premium sneakers</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Reviews Section */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem 5rem' }}>
        <div style={{ borderTop: '1px solid #222', paddingTop: '4rem', display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
          
          {/* Review List */}
          <div style={{ flex: '2 1 500px' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Customer Reviews</h2>
            {reviews.length === 0 ? (
              <p style={{ color: '#888' }}>No reviews yet. Be the first to review this product!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {reviews.map((rev: any) => (
                  <div key={rev.id} style={{ backgroundColor: '#141414', padding: '1.5rem', borderRadius: '16px', border: '1px solid #222' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 700 }}>{rev.user?.name || 'Customer'}</span>
                      <span style={{ color: '#ff4500' }}>{'⭐'.repeat(rev.rating)}</span>
                    </div>
                    <p style={{ color: '#aaa', margin: 0, fontSize: '0.95rem' }}>{rev.comment}</p>
                    <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '1rem' }}>
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a Review */}
          <div style={{ flex: '1 1 350px' }}>
            <div style={{ backgroundColor: '#141414', padding: '2rem', borderRadius: '20px', border: '1px solid #222' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Write a Review</h3>
              <form onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#888' }}>Rating (1-5)</label>
                  <select 
                    value={newReview.rating} 
                    onChange={e => setNewReview({...newReview, rating: Number(e.target.value)})}
                    style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', backgroundColor: '#0a0a0a', border: '1px solid #333', color: '#fff', fontSize: '1rem' }}
                  >
                    {[5,4,3,2,1].map(num => <option key={num} value={num}>{num} Stars</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#888' }}>Your Comment</label>
                  <textarea 
                    required
                    rows={4}
                    value={newReview.comment}
                    onChange={e => setNewReview({...newReview, comment: e.target.value})}
                    placeholder="What do you think about these shoes?"
                    style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', backgroundColor: '#0a0a0a', border: '1px solid #333', color: '#fff', fontSize: '1rem', resize: 'vertical' }}
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={isSubmittingReview}
                  style={{ backgroundColor: '#fff', color: '#000', padding: '1rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', marginTop: '0.5rem' }}
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>

        </div>
      </section>

      {/* Fullscreen Zoom Modal (Double Click) */}
      {isZoomed && product.imageUrl && (
        <div 
          onClick={() => setIsZoomed(false)}
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'zoom-out' }}
        >
          <img src={product.imageUrl} alt={product.name} style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }} />
          <div style={{ position: 'absolute', top: '2rem', right: '2rem', color: '#fff', fontSize: '2rem', fontWeight: 'bold' }}>✕</div>
        </div>
      )}

    </div>
  );
}
