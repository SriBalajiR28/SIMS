import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const IncomingDashboard = () => {
  const [stats, setStats]           = useState({ pendingOrders:0, shipments:0, approved:0, rejected:0 });
  const [pendingOrders, setPendingOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Pending purchase orders — waiting to be received
    API.get('/purchase/orders/pending').then(r => {
      const data = r.data;
      const list = Array.isArray(data) ? data
                 : data?.content ? data.content : [];
      setPendingOrders(list.slice(0, 5));
      setStats(prev => ({ ...prev, pendingOrders: list.length }));
    }).catch(() => {});

    // Shipments
    API.get('/incoming/shipments').then(r => {
      const data = r.data;
      const list = Array.isArray(data) ? data
                 : data?.content ? data.content : [];
      setStats(prev => ({
        ...prev,
        shipments: list.length,
        approved:  list.filter(s => s.status === 'APPROVED').length,
        rejected:  list.filter(s => s.status === 'REJECTED').length,
      }));
    }).catch(() => {});
  }, []);

  const cards = [
    { label:'Pending Purchase Orders', value: stats.pendingOrders,
      color:'#ba7517', path:'/incoming/receive' },
    { label:'Total Shipments',         value: stats.shipments,
      color:'#4f46e5', path:'/incoming/shipments' },
    { label:'Approved',                value: stats.approved,
      color:'#0f6e56', path:'/incoming/shipments' },
    { label:'Rejected',                value: stats.rejected,
      color:'#e24b4a', path:'/incoming/shipments' },
  ];

  return (
    <div>
      <h2 style={styles.heading}>Incoming Dashboard</h2>

      {/* Stats */}
      <div style={styles.grid}>
        {cards.map(c => (
          <div key={c.label}
            style={{ ...styles.card, borderTop:`4px solid ${c.color}`,
                     cursor:'pointer' }}
            onClick={() => navigate(c.path)}>
            <p style={styles.label}>{c.label}</p>
            <p style={{ ...styles.value, color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Pending Orders waiting to be received */}
      <div style={styles.card2}>
        <div style={styles.cardHeader}>
          <h3 style={styles.sub}>
            Pending Purchase Orders
            {stats.pendingOrders > 0 &&
              <span style={styles.badge}>{stats.pendingOrders}</span>}
          </h3>
          <button style={styles.receiveBtn}
            onClick={() => navigate('/incoming/receive')}>
            Receive a Shipment
          </button>
        </div>

        {pendingOrders.length === 0
          ? <p style={styles.empty}>No pending purchase orders.</p>
          : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  {['Order ID','Supplier','Items','Created'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingOrders.map(o => (
                  <tr key={o.id} style={styles.tr}>
                    <td style={styles.td}>#{o.id}</td>
                    <td style={styles.td}>{o.supplier}</td>
                    <td style={styles.td}>{o.items?.length || 0} item(s)</td>
                    <td style={styles.td}>
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>

      {/* Quick Actions */}
      <div style={styles.card2}>
        <h3 style={styles.sub}>Quick Actions</h3>
        <div style={styles.btnRow}>
          <button style={styles.btn}
            onClick={() => navigate('/incoming/receive')}>
            Receive New Shipment
          </button>
          <button style={{ ...styles.btn, background:'#334155' }}
            onClick={() => navigate('/incoming/shipments')}>
            View All Shipments
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  heading:    { color:'#1e3a5f', marginBottom:'24px', fontSize:'22px' },
  grid:       { display:'grid',
                gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))',
                gap:'16px', marginBottom:'20px' },
  card:       { background:'#fff', borderRadius:'10px', padding:'20px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)', cursor:'pointer' },
  card2:      { background:'#fff', borderRadius:'10px', padding:'24px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)', marginBottom:'20px' },
  cardHeader: { display:'flex', justifyContent:'space-between',
                alignItems:'center', marginBottom:'16px' },
  label:      { color:'#64748b', fontSize:'13px', margin:'0 0 8px' },
  value:      { fontSize:'32px', fontWeight:'700', margin:0 },
  sub:        { color:'#334155', fontSize:'16px', margin:0,
                display:'flex', alignItems:'center', gap:'10px' },
  badge:      { background:'#ba7517', color:'#fff', borderRadius:'12px',
                padding:'2px 10px', fontSize:'13px', fontWeight:'700' },
  receiveBtn: { background:'#993C1D', color:'#fff', border:'none',
                padding:'8px 18px', borderRadius:'8px', cursor:'pointer',
                fontSize:'14px', fontWeight:'600' },
  table:      { width:'100%', borderCollapse:'collapse' },
  thead:      { background:'#f8fafc' },
  th:         { padding:'10px 12px', textAlign:'left', fontSize:'13px',
                color:'#64748b', borderBottom:'1px solid #e2e8f0' },
  tr:         { borderBottom:'1px solid #f1f5f9' },
  td:         { padding:'10px 12px', fontSize:'14px', color:'#334155' },
  empty:      { color:'#94a3b8', textAlign:'center', padding:'24px',
                fontSize:'14px' },
  btnRow:     { display:'flex', gap:'12px', flexWrap:'wrap' },
  btn:        { padding:'10px 20px', background:'#4f46e5', color:'#fff',
                border:'none', borderRadius:'8px', cursor:'pointer',
                fontSize:'14px', fontWeight:'600' },
};

export default IncomingDashboard;