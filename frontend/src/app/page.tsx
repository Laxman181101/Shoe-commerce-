import Link from 'next/link';
import NotificationBell from '../components/NotificationBell';

async function getProducts() {
  try {
    const res = await fetch(`http://localhost:5000/api/products`, {
      cache: 'no-store', // ensures fresh data every time
    });
    
    if (!res.ok) {
      throw new Error('Failed to fetch products');
    }
    
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

async function getBanners() {
  try {
    const res = await fetch(`http://localhost:5000/api/banners?active=true`, {
      cache: 'no-store',
    });
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Error fetching banners:', error);
    return [];
  }
}

export default async function Home() {
  // 1. Backend se data mangwaya (Server Side par)
  const products = await getProducts();
  const banners = await getBanners();
  const heroBanner = banners.length > 0 ? banners[0] : null;

  return (
    <main className="container">
      {/* 2. Premium Navbar */}
      <nav className="nav" style={{ position: 'sticky', top: 0, backgroundColor: 'rgba(10, 10, 10, 0.8)', backdropFilter: 'blur(10px)', zIndex: 100 }}>
        <div className="logo" style={{ fontSize: '1.8rem' }}>Kicks<span style={{ color: '#ff4500' }}>.</span></div>
        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart">Cart</Link>
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <NotificationBell />
            <Link href="/login" className="btn-primary" style={{ background: 'transparent', border: '1px solid #ff4500', color: '#ff4500' }}>Login</Link>
            <Link href="/signup" className="btn-primary">Sign Up</Link>
          </div>
        </div>
      </nav>

      {/* 3. Hero Section (Banner) */}
      {heroBanner ? (
        <header className="hero" style={{ 
          minHeight: '85vh', 
          position: 'relative', 
          overflow: 'hidden',
          backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(10,10,10,1)), url(${heroBanner.imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '30px',
          marginTop: '1rem',
          display: 'flex',
          alignItems: 'center',
          padding: '4rem'
        }}>
          <div style={{ maxWidth: '800px', zIndex: 1 }}>
            <h1 className="title-xl" style={{ marginBottom: '1.5rem', textShadow: '0 10px 30px rgba(0,0,0,0.8)' }}>
              {heroBanner.title || 'Step Into The Future.'}
            </h1>
            <p style={{ fontSize: '1.3rem', lineHeight: '1.6', marginBottom: '3rem', color: '#f0f0f0', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Premium footwear designed for comfort, styled for the streets. Discover our latest collection and elevate your sneaker game to the next level.
            </p>
            {heroBanner.linkUrl && (
              <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'flex-start' }}>
                <Link href={heroBanner.linkUrl} className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 0 20px rgba(255,69,0,0.4)' }}>
                  Shop Now <span>→</span>
                </Link>
              </div>
            )}
          </div>
        </header>
      ) : (
        <header className="hero" style={{ minHeight: '85vh', position: 'relative', overflow: 'hidden' }}>
          {/* Abstract background blobs */}
          <div style={{ position: 'absolute', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(255,69,0,0.15) 0%, rgba(0,0,0,0) 70%)', top: '-10%', right: '-10%', zIndex: -1 }}></div>
          <div style={{ position: 'absolute', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 70%)', bottom: '10%', left: '-10%', zIndex: -1 }}></div>
          
          <div style={{ maxWidth: '800px', zIndex: 1 }}>
            <h1 className="title-xl" style={{ marginBottom: '1.5rem', textShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>Step Into<br />The Future.</h1>
            <p style={{ fontSize: '1.3rem', lineHeight: '1.6', marginBottom: '3rem', color: '#ccc' }}>Premium footwear designed for comfort, styled for the streets. Discover our latest collection and elevate your sneaker game to the next level.</p>
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
              <Link href="/shop" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 0 20px rgba(255,69,0,0.4)' }}>
                Shop Collection <span>→</span>
              </Link>
            </div>
          </div>
        </header>
      )}

      {/* 4. Products Grid (Backend Data) */}
      <section style={{ padding: '4rem 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: '#fff', marginBottom: '0.5rem' }}>Latest Arrivals</h2>
            <p style={{ color: '#888' }}>Fresh kicks straight from the oven.</p>
          </div>
          <Link href="/shop" style={{ color: '#ff4500', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>View All <span>→</span></Link>
        </div>
        
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: '#141414', borderRadius: '20px', border: '1px dashed #333' }}>
            <p style={{ color: '#888', fontSize: '1.2rem' }}>No shoes found in the database. Please add some from the Admin Panel!</p>
          </div>
        ) : (
          <div className="product-grid" style={{ marginTop: '0' }}>
            {products.slice(0, 4).map((product: any) => (
              <Link href={`/shop/${product.id}`} key={product.id} className="product-card" style={{ textDecoration: 'none', display: 'block', background: 'linear-gradient(145deg, #1a1a1a, #111)' }}>
                <div className="product-image-placeholder" style={{ backgroundColor: '#0a0a0a', padding: '1rem', position: 'relative', overflow: 'hidden' }}>
                  {product.stock < 10 && product.stock > 0 && (
                    <span style={{ position: 'absolute', top: '10px', right: '10px', background: '#ff4500', color: '#fff', fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '20px', fontWeight: 700, zIndex: 10 }}>LOW STOCK</span>
                  )}
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.5))', transition: 'transform 0.3s ease' }} />
                  ) : (
                    '👟'
                  )}
                </div>
                <div style={{ padding: '0 0.5rem' }}>
                  <div className="product-brand" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.3rem', fontWeight: 600 }}>
                    {product.brand?.name || product.type?.name || 'Premium'}
                  </div>
                  <h3 className="product-name" style={{ fontSize: '1.1rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.5rem', fontWeight: 600 }}>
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
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
