import React, { useEffect, useState } from 'react';
import API from '../../api/axios';

const PERMS = ['view_stock', 'add_stock', 'edit_stock', 'delete_stock'];

const SetPermissions = () => {
  const [users, setUsers] = useState([]);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/admin/users').then(r => {
      const data = r.data;
      const list = Array.isArray(data) ? data
                 : data?.content ? data.content : [];
      // Filter out admins
      setUsers(list.filter(u => u.role !== 'ADMIN'));
    }).catch(() => {});
  }, []);

  const toggle = (userId, perm) => {
    setUsers(prev => prev.map(u => {
      if (u.id !== userId) return u;
      const current = u.restrictions || {};
      return {
        ...u,
        restrictions: {
          ...current,
          [perm]: !current[perm]
        }
      };
    }));
  };

  const save = async (user) => {
    setError(''); setSaved('');
    try {
      // ── CORRECT: wrap in { restrictions: ... } ──────────────────────
      await API.put(`/admin/users/${user.id}/restrictions`, {
        restrictions: user.restrictions
      });
      setSaved(`Saved for ${user.name || user.email}`);
      setTimeout(() => setSaved(''), 2500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const permLabel = (p) => p.replace('_', ' ');

  return (
    <div>
      <h2 style={styles.heading}>Set Permissions</h2>
      {saved && <p style={styles.ok}>{saved}</p>}
      {error && <p style={styles.err}>{error}</p>}

      {users.length === 0 && (
        <p style={styles.empty}>No users found.</p>
      )}

      {users.map(u => (
        <div key={u.id} style={styles.card}>
          <div style={styles.userRow}>
            <div>
              <p style={styles.name}>
                {u.name || u.username || '—'}
              </p>
              <p style={styles.email}>{u.email}</p>
              {u.userType && (
                <span style={{
                  ...styles.typeBadge,
                  background: {
                    PURCHASE_SALES: '#4f46e5',
                    WAREHOUSE:      '#185FA5',
                    INCOMING:       '#993C1D',
                  }[u.userType] || '#64748b'
                }}>
                  {{
                    PURCHASE_SALES: 'Purchase & Sales',
                    WAREHOUSE:      'Warehouse',
                    INCOMING:       'Incoming',
                  }[u.userType] || u.userType}
                </span>
              )}
            </div>
            <button style={styles.saveBtn} onClick={() => save(u)}>
              Save
            </button>
          </div>

          <div style={styles.permsRow}>
            {PERMS.map(p => (
              <label key={p} style={styles.permLabel}>
                <input
                  type="checkbox"
                  checked={!!u.restrictions?.[p]}
                  onChange={() => toggle(u.id, p)}
                  style={{ marginRight:'6px', cursor:'pointer' }}
                />
                {permLabel(p)}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  heading:   { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:      { background:'#fff', borderRadius:'10px', padding:'20px',
               boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
               marginBottom:'12px' },
  userRow:   { display:'flex', justifyContent:'space-between',
               alignItems:'flex-start', marginBottom:'14px' },
  name:      { fontWeight:'600', color:'#1e293b', margin:0,
               fontSize:'15px' },
  email:     { color:'#64748b', fontSize:'13px', margin:'3px 0 6px' },
  typeBadge: { color:'#fff', padding:'2px 10px', borderRadius:'10px',
               fontSize:'11px', fontWeight:'600' },
  permsRow:  { display:'flex', gap:'20px', flexWrap:'wrap',
               paddingTop:'10px',
               borderTop:'1px solid #f1f5f9' },
  permLabel: { display:'flex', alignItems:'center', fontSize:'14px',
               color:'#334155', cursor:'pointer',
               textTransform:'capitalize' },
  saveBtn:   { background:'#4f46e5', color:'#fff', border:'none',
               padding:'8px 20px', borderRadius:'8px', cursor:'pointer',
               fontWeight:'600', fontSize:'13px' },
  ok:        { color:'#0f6e56', fontSize:'14px',
               marginBottom:'12px', padding:'10px',
               background:'#f0fdf4', borderRadius:'8px' },
  err:       { color:'#e24b4a', fontSize:'14px',
               marginBottom:'12px', padding:'10px',
               background:'#fff5f5', borderRadius:'8px' },
  empty:     { color:'#94a3b8', textAlign:'center', padding:'32px' },
};

export default SetPermissions;