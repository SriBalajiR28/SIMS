import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const WarehouseDashboard = () => {
  const [stats, setStats] = useState({ products:0, alerts:0 });
  const navigate = useNavigate();
  const { isMobile } = useWindowSize();

  useEffect(() => {
    Promise.all([
      API.get('/stock', { params:{ limit:1 } }),
      API.get('/stock/alerts/count'),
    ]).then(([s, a]) => {
      setStats({ products: s.data?.total || 0, alerts: a.data.count || 0 });
    }).catch(() => {});
  }, []);

  const cards = [
    { label:'Total Products',  value:stats.products, color:'#4f46e5', path:'/warehouse/stock' },
    { label:'Active Alerts',   value:stats.alerts,   color:'#e24b4a', path:'/warehouse/alerts' },
  ];

  return (
    <div>
      <h2 style={S.heading}>Warehouse Dashboard</h2>
      <div style={{
        display:'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit,minmax(200px,1fr))',
        gap:'12px', marginBottom:'20px',
      }}>
        {cards.map(c => (
          <div key={c.label} onClick={() => navigate(c.path)}
            style={{...S.card, borderTop:`4px solid ${c.color}`, cursor:'pointer'}}>
            <p style={S.label}>{c.label}</p>
            <p style={{...S.value, color:c.color}}>{c.value}</p>
          </div>
        ))}
      </div>

      <div style={S.card}>
        <h3 style={S.sub}>Quick Actions</h3>
        <div style={{
          display:'grid',
          gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3,auto)',
          gap:'10px',
        }}>
          {[
            { label:'View Stock',       path:'/warehouse/stock',  color:'#4f46e5' },
            { label:'Adjust Stock',     path:'/warehouse/adjust', color:'#0f6e56' },
            { label:'Low Stock Alerts', path:'/warehouse/alerts', color:'#e24b4a' },
          ].map(b => (
            <button key={b.label} onClick={() => navigate(b.path)}
              style={{...S.btn, background:b.color}}>
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const S = {
  heading: { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:    { background:'#fff', borderRadius:'10px', padding:'20px',
             boxShadow:'0 2px 8px rgba(0,0,0,0.06)', marginBottom:'16px' },
  label:   { color:'#64748b', fontSize:'13px', margin:'0 0 8px' },
  value:   { fontSize:'32px', fontWeight:'700', margin:0 },
  sub:     { color:'#334155', marginBottom:'16px', fontSize:'16px' },
  btn:     { padding:'10px 16px', color:'#fff', border:'none',
             borderRadius:'8px', cursor:'pointer', fontSize:'14px',
             fontWeight:'600' },
};

export default WarehouseDashboard;