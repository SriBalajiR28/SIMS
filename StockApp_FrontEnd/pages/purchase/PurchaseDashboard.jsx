import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const PurchaseDashboard = () => {
  const [stats, setStats] = useState({ orders:0, pending:0, sales:0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch orders
    API.get('/purchase/orders').then(r => {
      const data = r.data;
      const list = Array.isArray(data) ? data
                 : data?.content ? data.content : [];
      setRecentOrders(list.slice(0, 5));
      setStats(prev => ({ ...prev, orders: list.length }));
    }).catch(() => {});

    // Fetch pending
    API.get('/purchase/orders/pending').then(r => {
      const data = r.data;
      const list = Array.isArray(data) ? data
                 : data?.content ? data.content : [];
      setStats(prev => ({ ...prev, pending: list.length }));
    }).catch(() => {});

    // Fetch sales
    API.get('/sales/orders', { params:{ page:1, limit:1 } }).then(r => {
      const data = r.data;
      const count = data?.totalElements ?? data?.total
                 ?? (Array.isArray(data) ? data.length : 0);
      setStats(prev => ({ ...prev, sales: count }));
    }).catch(() => {});
  }, []);

  const statusColor = (s) => ({
    PENDING:  '#ba7517',
    RECEIVED: '#0f6e56',
    REJECTED: '#b91c1c',
  }[s] || '#64748b');

  const cards = [
    { label:'Total Purchase Orders', value: stats.orders,
      color:'#4f46e5', path:'/purchase/orders' },
    { label:'Pending Orders',        value: stats.pending,
      color:'#ba7517', path:'/purchase/orders' },
    { label:'Total Sales',           value: stats.sales,
      color:'#0f6e56', path:'/sales/history' },
  ];

  return (
    <div>
      <h2 style={styles.heading}>Purchase & Sales Dashboard</h2>

      {/* Stats Cards */}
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

      {/* Recent Orders Preview */}
      {recentOrders.length > 0 && (
        <div style={styles.card2}>
          <div style={styles.cardHeader}>
            <h3 style={styles.sub}>Recent Purchase Orders</h3>
            <button style={styles.viewAll}
              onClick={() => navigate('/purchase/orders')}>
              View All
            </button>
          </div>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Order ID','Supplier','Items','Status','Date'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id} style={styles.tr}>
                  <td style={styles.td}>#{o.id}</td>
                  <td style={styles.td}>{o.supplier}</td>
                  <td style={styles.td}>{o.items?.length || 0} item(s)</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      background: statusColor(o.status)
                    }}>
                      {o.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quick Actions */}
      <div style={styles.card2}>
        <h3 style={styles.sub}>Quick Actions</h3>
        <div style={styles.btnRow}>
          <button style={styles.btn}
            onClick={() => navigate('/purchase/orders')}>
            Create Purchase Order
          </button>
          <button style={{ ...styles.btn, background:'#0f6e56' }}
            onClick={() => navigate('/sales/orders')}>
            Record Sale
          </button>
          <button style={{ ...styles.btn, background:'#334155' }}
            onClick={() => navigate('/sales/history')}>
            View Sales History
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  heading:    { color:'#1e3a5f', marginBottom:'24px', fontSize:'22px' },
  grid:       { display:'grid',
                gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))',
                gap:'16px', marginBottom:'20px' },
  card:       { background:'#fff', borderRadius:'10px', padding:'20px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
                transition:'box-shadow 0.2s' },
  card2:      { background:'#fff', borderRadius:'10px', padding:'24px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
                marginBottom:'20px' },
  cardHeader: { display:'flex', justifyContent:'space-between',
                alignItems:'center', marginBottom:'16px' },
  label:      { color:'#64748b', fontSize:'13px', margin:'0 0 8px' },
  value:      { fontSize:'32px', fontWeight:'700', margin:0 },
  sub:        { color:'#334155', fontSize:'16px', margin:0 },
  viewAll:    { background:'transparent', border:'1px solid #e2e8f0',
                padding:'6px 14px', borderRadius:'6px', cursor:'pointer',
                fontSize:'13px', color:'#64748b' },
  table:      { width:'100%', borderCollapse:'collapse' },
  thead:      { background:'#f8fafc' },
  th:         { padding:'10px 12px', textAlign:'left', fontSize:'13px',
                color:'#64748b', borderBottom:'1px solid #e2e8f0' },
  tr:         { borderBottom:'1px solid #f1f5f9' },
  td:         { padding:'10px 12px', fontSize:'14px', color:'#334155' },
  badge:      { color:'#fff', padding:'3px 10px', borderRadius:'10px',
                fontSize:'12px', fontWeight:'600' },
  btnRow:     { display:'flex', gap:'12px', flexWrap:'wrap' },
  btn:        { padding:'10px 20px', background:'#4f46e5', color:'#fff',
                border:'none', borderRadius:'8px', cursor:'pointer',
                fontSize:'14px', fontWeight:'600' },
};

export default PurchaseDashboard;