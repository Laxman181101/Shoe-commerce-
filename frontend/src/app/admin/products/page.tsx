"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [productTypes, setProductTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentProductId, setCurrentProductId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    stock: 0,
    gender: 'UNISEX',
    typeId: '',
    imageUrl: '',
    description: '',
    sizes: ''
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return router.push('/login');

      const [prodRes, typeRes] = await Promise.all([
        fetch(`http://${window.location.hostname}:5000/api/products`),
        fetch(`http://${window.location.hostname}:5000/api/product-types`)
      ]);

      const prodJson = await prodRes.json();
      const typeJson = await typeRes.json();

      if (prodJson.success) setProducts(prodJson.data);
      if (typeJson.success) setProductTypes(typeJson.data);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const openAddModal = () => {
    setEditMode(false);
    setFormData({ name: '', price: 0, stock: 0, gender: 'UNISEX', typeId: '', imageUrl: '', description: '', sizes: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setEditMode(true);
    setCurrentProductId(product.id);
    setFormData({
      name: product.name,
      price: product.price,
      stock: product.stock,
      gender: product.gender || 'UNISEX',
      typeId: product.typeId ? String(product.typeId) : '',
      imageUrl: product.imageUrl || '',
      description: product.description || '',
      sizes: product.sizes ? product.sizes.join(', ') : ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        alert('Product deleted');
        fetchData();
      } else {
        alert(json.message);
      }
    } catch (err) {
      alert('Error deleting product');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const url = editMode 
      ? `http://${window.location.hostname}:5000/api/products/${currentProductId}` 
      : `http://${window.location.hostname}:5000/api/products`;
    const method = editMode ? 'PUT' : 'POST';

    const payload = {
      ...formData,
      typeId: formData.typeId ? parseInt(formData.typeId, 10) : undefined,
      sizes: formData.sizes 
        ? formData.sizes.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s))
        : []
    };

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      const json = await res.json();
      if (json.success) {
        setIsModalOpen(false);
        fetchData();
        alert(`Product ${editMode ? 'updated' : 'added'} successfully`);
      } else {
        alert(json.message || 'Validation error');
      }
    } catch (error) {
      alert('Network error');
    }
  };

  if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading products...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f7fe', color: '#1b2559' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#fff', padding: '2rem 1.5rem', borderRight: '1px solid #e2e8f0' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4318ff', marginBottom: '3rem' }}>Kicks Admin.</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/admin/dashboard" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📊 Dashboard</Link>
          <Link href="/admin/products" style={{ padding: '0.8rem 1rem', borderRadius: '10px', backgroundColor: '#4318ff', color: '#fff', fontWeight: 600, textDecoration: 'none' }}>👟 Products</Link>
          <Link href="/admin/orders" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📦 Orders</Link>
          <Link href="/admin/users" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👥 Users</Link>
          <Link href="/admin/banners" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>🖼️ Banners</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <p style={{ color: '#707eae', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.2rem' }}>Pages / Products</p>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Manage Products</h1>
          </div>
          <button 
            onClick={openAddModal}
            style={{ backgroundColor: '#4318ff', color: '#fff', padding: '0.8rem 1.5rem', borderRadius: '30px', border: 'none', fontWeight: 700, cursor: 'pointer', boxShadow: '0px 10px 20px rgba(67, 24, 255, 0.2)' }}
          >
            + Add Product
          </button>
        </header>

        {/* Product Table */}
        <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ paddingBottom: '1rem' }}>Image</th>
                <th style={{ paddingBottom: '1rem' }}>Name</th>
                <th style={{ paddingBottom: '1rem' }}>Price</th>
                <th style={{ paddingBottom: '1rem' }}>Stock</th>
                <th style={{ paddingBottom: '1rem' }}>Gender</th>
                <th style={{ paddingBottom: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem 0' }}>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} style={{ width: '50px', height: '50px', borderRadius: '10px', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '50px', height: '50px', borderRadius: '10px', backgroundColor: '#f4f7fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👟</div>
                    )}
                  </td>
                  <td style={{ padding: '1rem 0', fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: '1rem 0', fontWeight: 600, color: '#4318ff' }}>₹{p.price}</td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ padding: '0.3rem 0.6rem', borderRadius: '10px', backgroundColor: p.stock > 10 ? '#e6fffa' : '#fffaf0', color: p.stock > 10 ? '#319795' : '#dd6b20', fontWeight: 700, fontSize: '0.8rem' }}>
                      {p.stock}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0' }}>{p.gender}</td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <button onClick={() => openEditModal(p)} style={{ background: 'none', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600, marginRight: '1rem' }}>Edit</button>
                    <button onClick={() => handleDelete(p.id)} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontWeight: 600 }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', width: '500px', maxWidth: '90%' }}>
            <h2 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>{editMode ? 'Edit Product' : 'Add New Product'}</h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Name</label>
                <input required type="text" name="name" value={formData.name} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Price (₹)</label>
                  <input required type="number" name="price" min="1" value={formData.price} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Stock</label>
                  <input required type="number" name="stock" min="0" value={formData.stock} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <option value="MEN">Men</option>
                    <option value="WOMEN">Women</option>
                    <option value="KIDS">Kids</option>
                    <option value="UNISEX">Unisex</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Category</label>
                  <select name="typeId" value={formData.typeId} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <option value="">Select Category</option>
                    {productTypes.map(pt => (
                      <option key={pt.id} value={pt.id}>{pt.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Image URL</label>
                  <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Shoe Sizes (e.g. 7, 8, 9, 10)</label>
                  <input type="text" name="sizes" value={formData.sizes} onChange={handleInputChange} placeholder="Comma separated" style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '0.8rem 1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'none', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" style={{ padding: '0.8rem 1.5rem', borderRadius: '10px', border: 'none', backgroundColor: '#4318ff', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>{editMode ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
