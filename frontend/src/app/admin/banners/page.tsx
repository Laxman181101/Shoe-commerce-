"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminBanners() {
  const router = useRouter();
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentBannerId, setCurrentBannerId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    linkUrl: '',
    isActive: true
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return router.push('/login');

      // Fetch all banners
      const res = await fetch(`http://${window.location.hostname}:5000/api/banners`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const json = await res.json();
      if (json.success) setBanners(json.data);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openAddModal = () => {
    setEditMode(false);
    setFormData({ title: '', imageUrl: '', linkUrl: '', isActive: true });
    setIsModalOpen(true);
  };

  const openEditModal = (banner: any) => {
    setEditMode(true);
    setCurrentBannerId(banner.id);
    setFormData({
      title: banner.title || '',
      imageUrl: banner.imageUrl || '',
      linkUrl: banner.linkUrl || '',
      isActive: banner.isActive
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/banners/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        alert('Banner deleted');
        fetchData();
      } else {
        alert(json.message);
      }
    } catch (err) {
      alert('Error deleting banner');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const url = editMode 
      ? `http://${window.location.hostname}:5000/api/banners/${currentBannerId}` 
      : `http://${window.location.hostname}:5000/api/banners`;
    const method = editMode ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      const json = await res.json();
      if (json.success) {
        setIsModalOpen(false);
        fetchData();
        alert(`Banner ${editMode ? 'updated' : 'added'} successfully`);
      } else {
        alert(json.message || 'Validation error');
      }
    } catch (error) {
      alert('Network error');
    }
  };

  if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading banners...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f7fe', color: '#1b2559' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#fff', padding: '2rem 1.5rem', borderRight: '1px solid #e2e8f0' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4318ff', marginBottom: '3rem' }}>Kicks Admin.</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/admin/dashboard" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📊 Dashboard</Link>
          <Link href="/admin/products" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👟 Products</Link>
          <Link href="/admin/orders" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📦 Orders</Link>
          <Link href="/admin/users" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👥 Users</Link>
          <Link href="/admin/banners" style={{ padding: '0.8rem 1rem', borderRadius: '10px', backgroundColor: '#4318ff', color: '#fff', fontWeight: 600, textDecoration: 'none' }}>🖼️ Banners</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <p style={{ color: '#707eae', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.2rem' }}>Pages / Banners</p>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Manage Banners</h1>
          </div>
          <button 
            onClick={openAddModal}
            style={{ backgroundColor: '#4318ff', color: '#fff', padding: '0.8rem 1.5rem', borderRadius: '30px', border: 'none', fontWeight: 700, cursor: 'pointer', boxShadow: '0px 10px 20px rgba(67, 24, 255, 0.2)' }}
          >
            + Add Banner
          </button>
        </header>

        {/* Banners Table */}
        <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ paddingBottom: '1rem' }}>Preview</th>
                <th style={{ paddingBottom: '1rem' }}>Title</th>
                <th style={{ paddingBottom: '1rem' }}>Link</th>
                <th style={{ paddingBottom: '1rem' }}>Status</th>
                <th style={{ paddingBottom: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {banners.length > 0 ? banners.map(banner => (
                <tr key={banner.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem 0' }}>
                    <div style={{ width: '120px', height: '60px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#f4f7fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {banner.imageUrl ? (
                        <img src={banner.imageUrl} alt={banner.title || 'Banner'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        'No Image'
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '1rem 0', fontWeight: 600 }}>{banner.title || 'Untitled Banner'}</td>
                  <td style={{ padding: '1rem 0', color: '#707eae' }}>
                    {banner.linkUrl ? <a href={banner.linkUrl} target="_blank" rel="noreferrer" style={{ color: '#4318ff' }}>View Link</a> : 'N/A'}
                  </td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ padding: '0.3rem 0.6rem', borderRadius: '10px', backgroundColor: banner.isActive ? '#e6fffa' : '#fffaf0', color: banner.isActive ? '#319795' : '#dd6b20', fontWeight: 700, fontSize: '0.8rem' }}>
                      {banner.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <button onClick={() => openEditModal(banner)} style={{ background: 'none', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600, marginRight: '1rem' }}>Edit</button>
                    <button onClick={() => handleDelete(banner.id)} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontWeight: 600 }}>Delete</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem 0', textAlign: 'center', color: '#a3aed1' }}>No banners uploaded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', width: '500px', maxWidth: '90%' }}>
            <h2 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>{editMode ? 'Edit Banner' : 'Add New Banner'}</h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Banner Title (Optional)</label>
                <input type="text" name="title" value={formData.title} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} placeholder="e.g. Summer Sale 2026" />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Image URL</label>
                <input required type="url" name="imageUrl" value={formData.imageUrl} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} placeholder="https://..." />
                {formData.imageUrl && (
                  <div style={{ marginTop: '1rem', width: '100%', height: '120px', borderRadius: '10px', overflow: 'hidden' }}>
                    <img src={formData.imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => (e.currentTarget.style.display = 'none')} />
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Target Link URL (Optional)</label>
                <input type="text" name="linkUrl" value={formData.linkUrl} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} placeholder="e.g. /shop" />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleInputChange} style={{ width: '18px', height: '18px' }} />
                <label htmlFor="isActive" style={{ fontSize: '1rem', fontWeight: 600, color: '#1b2559' }}>Is Active (Visible to Customers)</label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '0.8rem 1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'none', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" style={{ padding: '0.8rem 1.5rem', borderRadius: '10px', border: 'none', backgroundColor: '#4318ff', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>{editMode ? 'Update' : 'Upload'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
