"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      setIsLoggedIn(true);

      const res = await fetch(`http://${window.location.hostname}:5000/api/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        setNotifications(json.data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Polling every 30 seconds for new notifications
    const intervalId = setInterval(fetchNotifications, 30000);

    // Close dropdown on outside click
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const markAsRead = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const res = await fetch(`http://${window.location.hostname}:5000/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const res = await fetch(`http://${window.location.hostname}:5000/api/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (!isLoggedIn) return null;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button 
        onClick={() => setShowDropdown(!showDropdown)}
        style={{ 
          background: 'transparent', 
          border: 'none', 
          cursor: 'pointer', 
          position: 'relative',
          padding: '0.5rem',
          fontSize: '1.4rem'
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '0px',
            right: '0px',
            background: '#ff4500',
            color: 'white',
            borderRadius: '50%',
            width: '18px',
            height: '18px',
            fontSize: '0.7rem',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 5px rgba(255, 69, 0, 0.5)'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: '-50px',
          width: '320px',
          background: '#141414',
          border: '1px solid #333',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.8)',
          zIndex: 1000,
          overflow: 'hidden',
          marginTop: '10px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #222', backgroundColor: '#0a0a0a' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#fff' }}>Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} style={{ background: 'none', border: 'none', color: '#ff4500', cursor: 'pointer', fontSize: '0.85rem' }}>
                Mark all read
              </button>
            )}
          </div>
          
          <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#888', fontSize: '0.9rem' }}>
                No notifications yet.
              </div>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  onClick={() => !notif.isRead && markAsRead(notif.id)}
                  style={{ 
                    padding: '1rem', 
                    borderBottom: '1px solid #222', 
                    backgroundColor: notif.isRead ? 'transparent' : 'rgba(255, 69, 0, 0.05)',
                    cursor: notif.isRead ? 'default' : 'pointer',
                    transition: 'background-color 0.2s',
                    position: 'relative'
                  }}
                >
                  {!notif.isRead && <div style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ff4500' }}></div>}
                  <div style={{ paddingLeft: !notif.isRead ? '12px' : '0' }}>
                    <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem', marginBottom: '0.3rem' }}>{notif.title}</div>
                    <div style={{ color: '#aaa', fontSize: '0.85rem', lineHeight: '1.4' }}>{notif.message}</div>
                    <div style={{ color: '#555', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                      {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
