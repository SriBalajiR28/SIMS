import React, { useEffect, useState } from 'react';
import API from '../../api/axios';

const PurchaseOrders = () => {
  const [orders, setOrders]     = useState([]);
  const [products, setProducts] = useState([]);
  const [supplier, setSupplier] = useState('');
  const [items, setItems]       = useState([{ productId:'', quantity:1 }]);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [tab, setTab]           = useState('list');

  const load = () => {
    // Fix: safely handle response whether array or page object
    API.get('/purchase/orders').then(r => {
      const data = r.data;
      if (Array.isArray(data)) {
        setOrders(data);
      } else if (data?.content) {
        setOrders(data.content);
      } else {
        setOrders([]);
      }
    }).catch(() => setOrders([]));

    API.get('/stock', { params:{ limit:100 } })
       .then(r => {
         const data = r.data;
         setProducts(Array.isArray(data) ? data : data?.items || []);
       }).catch(() => setProducts([]));
  };

  useEffect(() => { load(); }, []);

  const addItem = () =>
    setItems([...items, { productId:'', quantity:1 }]);

  const removeItem = (idx) =>
    setItems(items.filter((_, i) => i !== idx));

  const updateItem = (idx, field, val) => {
    const copy = [...items];
    copy[idx][field] = val;
    setItems(copy);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await API.post('/purchase/orders', { supplier, items });
      setSuccess('Purchase order created successfully!');
      setSupplier('');
      setItems([{ productId:'', quantity:1 }]);
      load();
      setTab('list');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create order.');
    } finally { setLoading(false); }
  };

  const statusColor = (s) => ({
    PENDING:  '#ba7517',
    RECEIVED: '#0f6e56',
    REJECTED: '#b91c1c',
  }[s] || '#64748b');

  return (
    <div>
      <div style={styles.topRow}>
        <h2 style={styles.heading}>Purchase Orders</h2>
        <button style={styles.newBtn}
          onClick={() => setTab(tab === 'list' ? 'create' : 'list')}>
          {tab === 'list' ? '+ New Order' : '← Back to List'}
        </button>
      </div>

      {/* ── CREATE FORM ── */}
      {tab === 'create' && (
        <div style={styles.card}>
          <h3 style={styles.sub}>Create Purchase Order</h3>
          <form onSubmit={submit}>

            <label style={styles.lbl}>Supplier Name</label>
            <input style={styles.input} placeholder="Enter supplier name"
              value={supplier}
              onChange={e => setSupplier(e.target.value)} required/>

            <label style={styles.lbl}>Products</label>
            {items.map((item, idx) => (
              <div key={idx} style={styles.itemRow}>
                <select style={{ ...styles.input, flex:2, marginBottom:0 }}
                  value={item.productId}
                  onChange={e => updateItem(idx,'productId',e.target.value)}
                  required>
                  <option value="">Select Product</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <input style={{ ...styles.input, flex:1, marginBottom:0 }}
                  type="number" placeholder="Quantity"
                  min="1" value={item.quantity}
                  onChange={e => updateItem(idx,'quantity',e.target.value)}
                  required/>
                {items.length > 1 && (
                  <button type="button" style={styles.removeBtn}
                    onClick={() => removeItem(idx)}>✕</button>
                )}
              </div>
            ))}

            <button type="button" style={styles.addItemBtn} onClick={addItem}>
              + Add Another Product
            </button>

            {error   && <p style={styles.err}>{error}</p>}
            {success && <p style={styles.ok}>{success}</p>}

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Create Purchase Order'}
            </button>
          </form>
        </div>
      )}

      {/* ── ORDERS LIST ── */}
      {tab === 'list' && (
        <div style={styles.card}>
          {orders.length === 0
            ? (
              <p style={styles.empty}>
                No purchase orders yet. Click "+ New Order" to create one.
              </p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    {['ID','Supplier','Status','Items','Date'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* SAFE: Array.isArray check before map */}
                  {Array.isArray(orders) && orders.map(o => (
                    <tr key={o.id} style={styles.tr}>
                      <td style={styles.td}>#{o.id}</td>
                      <td style={styles.td}>{o.supplier}</td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.badge,
                          background: statusColor(o.status)
                        }}>
                          {o.status}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {o.items?.length || 0} item(s)
                      </td>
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
      )}
    </div>
  );
};

const styles = {
  topRow:     { display:'flex', justifyContent:'space-between',
                alignItems:'center', marginBottom:'20px' },
  heading:    { color:'#1e3a5f', fontSize:'22px', margin:0 },
  newBtn:     { background:'#4f46e5', color:'#fff', border:'none',
                padding:'10px 20px', borderRadius:'8px', cursor:'pointer',
                fontSize:'14px', fontWeight:'600' },
  card:       { background:'#fff', borderRadius:'10px', padding:'28px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  sub:        { color:'#1e3a5f', marginBottom:'20px', fontSize:'17px' },
  lbl:        { display:'block', color:'#64748b', fontSize:'13px',
                marginBottom:'6px', fontWeight:'600' },
  input:      { width:'100%', padding:'10px 12px', borderRadius:'8px',
                border:'1px solid #e2e8f0', fontSize:'14px',
                marginBottom:'14px', boxSizing:'border-box' },
  itemRow:    { display:'flex', gap:'10px', alignItems:'center',
                marginBottom:'12px' },
  removeBtn:  { background:'#fee2e2', border:'none', color:'#b91c1c',
                width:'36px', height:'40px', borderRadius:'6px',
                cursor:'pointer', fontSize:'16px', flexShrink:0 },
  addItemBtn: { background:'#f1f5f9', border:'1px dashed #94a3b8',
                color:'#64748b', padding:'8px 16px', borderRadius:'8px',
                cursor:'pointer', fontSize:'14px', marginBottom:'16px',
                marginTop:'4px', display:'block' },
  submitBtn:  { width:'100%', padding:'12px', background:'#4f46e5',
                color:'#fff', border:'none', borderRadius:'8px',
                fontSize:'15px', fontWeight:'600', cursor:'pointer' },
  table:      { width:'100%', borderCollapse:'collapse' },
  thead:      { background:'#f8fafc' },
  th:         { padding:'10px 12px', textAlign:'left', fontSize:'13px',
                color:'#64748b', borderBottom:'1px solid #e2e8f0' },
  tr:         { borderBottom:'1px solid #f1f5f9' },
  td:         { padding:'10px 12px', fontSize:'14px', color:'#334155' },
  badge:      { color:'#fff', padding:'3px 10px', borderRadius:'10px',
                fontSize:'12px', fontWeight:'600' },
  empty:      { color:'#94a3b8', textAlign:'center', padding:'32px',
                fontSize:'15px' },
  err:        { color:'#e24b4a', fontSize:'13px', marginBottom:'10px' },
  ok:         { color:'#0f6e56', fontSize:'13px', marginBottom:'10px' },
};

export default PurchaseOrders;