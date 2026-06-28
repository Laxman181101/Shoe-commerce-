"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    mobileNumber: '',
    role: 'USER'
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return router.push('/login');

      const res = await fetch(`http://${window.location.hostname}:5000/api/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const json = await res.json();
      if (json.success) setUsers(json.data);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openAddModal = () => {
    setEditMode(false);
    setFormData({ name: '', email: '', password: '', mobileNumber: '', role: 'USER' });
    setIsModalOpen(true);
  };

  const openEditModal = (user: any) => {
    setEditMode(true);
    setCurrentUserId(user.id);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '', // blank on edit
      mobileNumber: user.mobileNumber || '',
      role: user.role || 'USER'
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        alert('User deleted');
        fetchData();
      } else {
        alert(json.message);
      }
    } catch (err) {
      alert('Error deleting user');
    }
  };

  const toggleUserStatus = async (user: any) => {
    const newStatus = user.isBlocked ? 'ACTIVE' : 'BLOCKED';
    if (!confirm(`Are you sure you want to ${newStatus === 'BLOCKED' ? 'block' : 'unblock'} this user?`)) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://${window.location.hostname}:5000/api/users/${user.id}/status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const json = await res.json();
      if (json.success) {
        alert(json.message);
        fetchData();
      } else {
        alert(json.message);
      }
    } catch (err) {
      alert('Error updating user status');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const url = editMode 
      ? `http://${window.location.hostname}:5000/api/users/${currentUserId}` 
      : `http://${window.location.hostname}:5000/api/users`;
    const method = editMode ? 'PUT' : 'POST';

    const payload: any = { ...formData };
    if (editMode && !payload.password) {
      delete payload.password; // Don't send empty password on edit
    }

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
        alert(`User ${editMode ? 'updated' : 'added'} successfully`);
      } else {
        alert(json.message || 'Validation error');
      }
    } catch (error) {
      alert('Network error');
    }
  };

  if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading users...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f7fe', color: '#1b2559' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#fff', padding: '2rem 1.5rem', borderRight: '1px solid #e2e8f0' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4318ff', marginBottom: '3rem' }}>Kicks Admin.</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/admin/dashboard" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📊 Dashboard</Link>
          <Link href="/admin/products" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>👟 Products</Link>
          <Link href="/admin/orders" style={{ padding: '0.8rem 1rem', borderRadius: '10px', color: '#a3aed1', fontWeight: 600, textDecoration: 'none' }}>📦 Orders</Link>
          <Link href="/admin/users" style={{ padding: '0.8rem 1rem', borderRadius: '10px', backgroundColor: '#4318ff', color: '#fff', fontWeight: 600, textDecoration: 'none' }}>👥 Users</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <p style={{ color: '#707eae', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.2rem' }}>Pages / Users</p>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Manage Users</h1>
          </div>
          <button 
            onClick={openAddModal}
            style={{ backgroundColor: '#4318ff', color: '#fff', padding: '0.8rem 1.5rem', borderRadius: '30px', border: 'none', fontWeight: 700, cursor: 'pointer', boxShadow: '0px 10px 20px rgba(67, 24, 255, 0.2)' }}
          >
            + Add User
          </button>
        </header>

        {/* Users Table */}
        <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ paddingBottom: '1rem' }}>Name</th>
                <th style={{ paddingBottom: '1rem' }}>Email</th>
                <th style={{ paddingBottom: '1rem' }}>Role</th>
                <th style={{ paddingBottom: '1rem' }}>Status</th>
                <th style={{ paddingBottom: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 600 }}>{user.name}</td>
                  <td style={{ padding: '1rem 0', color: '#707eae' }}>{user.email}</td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ padding: '0.3rem 0.6rem', borderRadius: '10px', backgroundColor: user.role === 'SUPER_ADMIN' ? '#e6fffa' : '#f4f7fe', color: user.role === 'SUPER_ADMIN' ? '#319795' : '#4318ff', fontWeight: 700, fontSize: '0.8rem' }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ padding: '0.3rem 0.6rem', borderRadius: '10px', backgroundColor: user.isBlocked ? '#fffaf0' : '#e6fffa', color: user.isBlocked ? '#dd6b20' : '#319795', fontWeight: 700, fontSize: '0.8rem' }}>
                      {user.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <button onClick={() => toggleUserStatus(user)} style={{ background: 'none', border: 'none', color: user.isBlocked ? '#319795' : '#dd6b20', cursor: 'pointer', fontWeight: 600, marginRight: '1rem' }}>
                      {user.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                    <button onClick={() => openEditModal(user)} style={{ background: 'none', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600, marginRight: '1rem' }}>Edit</button>
                    <button onClick={() => handleDelete(user.id)} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontWeight: 600 }}>Delete</button>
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
            <h2 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>{editMode ? 'Edit User' : 'Add New User'}</h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Name</label>
                <input required type="text" name="name" value={formData.name} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Email</label>
                <input required type="email" name="email" value={formData.email} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Mobile Number</label>
                <input type="text" name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Password {editMode && '(leave blank to keep current)'}</label>
                <input type={editMode ? "password" : "text"} name="password" required={!editMode} value={formData.password} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: '#1b2559' }}>Role</label>
                <select name="role" value={formData.role} onChange={handleInputChange} style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <option value="USER">User</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="DELIVERY_AGENT">Delivery Agent</option>
                </select>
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
