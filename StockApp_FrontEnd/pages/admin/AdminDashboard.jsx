import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users:0, alerts:0 });
  const navigate = useNavigate();
  const { isMobile } = useWindowSize();

  useEffect(() => {
    Promise.all([
      API.get('/admin/users'),
      API.get('/stock/alerts/count'),
    ]).then(([u, a]) => {
      const users = Array.isArray(u.data) ? u.data : u.data?.content || [];
      setStats({ users: users.length, alerts: a.data.count || 0 });
    }).catch(() => {});
  }, []);

  const cards = [
    { label:'Total Users',   value:stats.users,  color:'#4f46e5', path:'/admin/users' },
    { label:'Active Alerts', value:stats.alerts, color:'#e24b4a', path:'/warehouse/alerts' },
  ];

  return (
    <div>
      <h2 style={S.heading}>Admin Dashboard</h2>
      <div style={{
        display:'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(200px,1fr))',
        gap:'12px', marginBottom:'24px',
      }}>
        {cards.map(c => (
          <div key={c.label} onClick={() => navigate(c.path)}
            style={{ ...S.card, borderTop:`4px solid ${c.color}`, cursor:'pointer' }}>
            <p style={S.cardLabel}>{c.label}</p>
            <p style={{ ...S.cardValue, color:c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div style={S.card}>
        <h3 style={S.sub}>Quick Actions</h3>
        <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
          {[
            { label:'Manage Users', path:'/admin/users', color:'#4f46e5' },
            { label:'Set Permissions', path:'/admin/permissions', color:'#0f6e56' },
            { label:'View Audit Log', path:'/admin/audit', color:'#334155' },
          ].map(b => (
            <button key={b.label} onClick={() => navigate(b.path)}
              style={{ ...S.btn, background:b.color,
                       flex: isMobile ? '1 1 40%' : 'none' }}>
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const S = {
  heading:   { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:      { background:'#fff', borderRadius:'10px', padding:'20px',
               boxShadow:'0 2px 8px rgba(0,0,0,0.06)', marginBottom:'16px' },
  sub:       { color:'#334155', marginBottom:'16px', fontSize:'16px' },
  cardLabel: { color:'#64748b', fontSize:'13px', margin:'0 0 8px' },
  cardValue: { fontSize:'32px', fontWeight:'700', margin:0 },
  btn:       { padding:'10px 16px', color:'#fff', border:'none',
               borderRadius:'8px', cursor:'pointer', fontSize:'14px',
               fontWeight:'600' },
};

export default AdminDashboard;