import React, { useEffect, useState, useRef } from 'react';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const SalesOrders = () => {
  const [products, setProducts] = useState([]);
  const [customer, setCustomer] = useState('');
  const [items, setItems]       = useState([{
    productId:'', productName:'', quantity:1, unitPrice:'', dropOpen:false
  }]);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const { isMobile }            = useWindowSize();
  const dropRefs                = useRef([]);

  useEffect(() => {
    API.get('/stock', { params:{ limit:100 } }).then(r => {
      const d = r.data;
      setProducts(Array.isArray(d) ? d : d?.items || []);
    }).catch(() => {});
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      setItems(prev => prev.map((item, i) => {
        if (dropRefs.current[i] && !dropRefs.current[i].contains(e.target)) {
          return { ...item, dropOpen:false };
        }
        return item;
      }));
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addItem = () =>
    setItems([...items, {
      productId:'', productName:'', quantity:1, unitPrice:'', dropOpen:false
    }]);

  const removeItem = (idx) =>
    setItems(items.filter((_,i) => i !== idx));

  const updateItem = (idx, field, val) => {
    const copy = [...items];
    copy[idx] = { ...copy[idx], [field]: val };
    setItems(copy);
  };

  const selectProduct = (idx, p) => {
    const copy = [...items];
    copy[idx] = {
      ...copy[idx],
      productId:   String(p.id),
      productName: p.name,
      dropOpen:    false,
    };
    setItems(copy);
  };

  const toggleDrop = (idx) => {
    setItems(prev => prev.map((item, i) => ({
      ...item,
      dropOpen: i === idx ? !item.dropOpen : false,
    })));
  };

  const submit = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      const payload = items.map(item => ({
        productId: item.productId,
        quantity:  item.quantity,
        unitPrice: item.unitPrice,
      }));
      await API.post('/sales/orders', { customer, items: payload });
      setSuccess('Sale recorded successfully!');
      setCustomer('');
      setItems([{ productId:'', productName:'', quantity:1,
                  unitPrice:'', dropOpen:false }]);
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating sale.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h2 style={S.heading}>Create Sales Order</h2>
      <div style={S.card}>
        <form onSubmit={submit}>

          {/* Customer */}
          <label style={S.lbl}>Customer Name</label>
          <input style={S.input} placeholder="Customer name"
            value={customer}
            onChange={e => setCustomer(e.target.value)} required/>

          {/* Line items */}
          <label style={S.lbl}>
            Products
            <span style={{color:'#94a3b8', fontSize:'12px', fontWeight:'400',
                          marginLeft:'6px'}}>
              — add one or more
            </span>
          </label>

          <div style={{display:'flex', flexDirection:'column', gap:'12px',
                       marginBottom:'14px'}}>
            {items.map((item, idx) => (
              <div key={idx} style={S.itemCard}>
                <div style={{display:'flex', justifyContent:'space-between',
                             alignItems:'center', marginBottom:'10px'}}>
                  <span style={{color:'#64748b', fontSize:'12px',
                                fontWeight:'700'}}>
                    Item {idx + 1}
                  </span>
                  {items.length > 1 && (
                    <button type="button"
                      style={{background:'#fee2e2', border:'none',
                              color:'#b91c1c', padding:'3px 10px',
                              borderRadius:'6px', cursor:'pointer',
                              fontSize:'12px'}}
                      onClick={() => removeItem(idx)}>
                      Remove
                    </button>
                  )}
                </div>

                {/* Custom product dropdown */}
                <div ref={el => dropRefs.current[idx] = el}
                  style={{ position:'relative', marginBottom:'10px' }}>
                  <button type="button"
                    style={{
                      ...S.dropTrigger,
                      borderColor: item.dropOpen ? '#4f46e5' : '#e2e8f0',
                    }}
                    onClick={() => toggleDrop(idx)}>
                    <span style={{
                      color: item.productId ? '#1e3a5f' : '#94a3b8',
                      overflow:'hidden', textOverflow:'ellipsis',
                      whiteSpace:'nowrap',
                    }}>
                      {item.productName || 'Select Product'}
                    </span>
                    <span style={{
                      color:'#64748b', fontSize:'11px', flexShrink:0,
                      transform: item.dropOpen ? 'rotate(180deg)' : 'none',
                      transition:'transform 0.2s',
                    }}>▼</span>
                  </button>

                  {item.dropOpen && (
                    <div style={S.dropPanel}>
                      {products.map(p => (
                        <div key={p.id}
                          style={{
                            padding:'10px 14px',
                            borderBottom:'1px solid #f8fafc',
                            cursor:'pointer',
                            background: item.productId===String(p.id)
                              ? '#eef2ff' : '#fff',
                          }}
                          onMouseEnter={e => {
                            if (item.productId!==String(p.id))
                              e.currentTarget.style.background='#f8fafc';
                          }}
                          onMouseLeave={e => {
                            if (item.productId!==String(p.id))
                              e.currentTarget.style.background='#fff';
                          }}
                          onClick={() => selectProduct(idx, p)}>
                          <div style={{display:'flex',
                                       justifyContent:'space-between',
                                       alignItems:'center'}}>
                            <span style={{
                              fontWeight:'600', fontSize:'13px',
                              color: item.productId===String(p.id)
                                ? '#4f46e5' : '#1e3a5f',
                            }}>
                              {p.name}
                            </span>
                            <span style={{fontSize:'11px', color:'#94a3b8',
                                          flexShrink:0, marginLeft:'8px'}}>
                              Stock: {p.quantity ?? 0}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Qty + Price */}
                <div style={{
                  display:'grid',
                  gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr',
                  gap:'10px',
                }}>
                  <div>
                    <label style={S.smallLbl}>Quantity</label>
                    <input style={S.input} type="number"
                      placeholder="Qty" min="1"
                      value={item.quantity}
                      onChange={e => updateItem(idx,'quantity',e.target.value)}
                      required/>
                  </div>
                  <div>
                    <label style={S.smallLbl}>Unit Price</label>
                    <input style={S.input} type="number"
                      placeholder="0.00" min="0" step="0.01"
                      value={item.unitPrice}
                      onChange={e => updateItem(idx,'unitPrice',e.target.value)}
                      required/>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add item */}
          <button type="button" style={S.addBtn} onClick={addItem}>
            + Add Another Product
          </button>

          {error   && <p style={S.err}>{error}</p>}
          {success && <p style={S.ok}>{success}</p>}

          <button type="submit" style={S.submitBtn} disabled={loading}>
            {loading ? 'Recording...' : '💰 Record Sale'}
          </button>
        </form>
      </div>
    </div>
  );
};

const S = {
  heading:   { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:      { background:'#fff', borderRadius:'12px', padding:'20px',
               boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  lbl:       { display:'block', color:'#64748b', fontSize:'13px',
               fontWeight:'600', marginBottom:'6px' },
  smallLbl:  { display:'block', color:'#94a3b8', fontSize:'11px',
               fontWeight:'600', marginBottom:'4px',
               textTransform:'uppercase', letterSpacing:'0.3px' },
  input:     { width:'100%', padding:'10px 12px', borderRadius:'8px',
               border:'1px solid #e2e8f0', fontSize:'14px',
               marginBottom:'4px', boxSizing:'border-box' },
  itemCard:  { background:'#f8fafc', borderRadius:'10px', padding:'14px',
               border:'1px solid #e2e8f0' },
  dropTrigger:{ width:'100%', padding:'10px 12px', borderRadius:'8px',
                border:'2px solid #e2e8f0', fontSize:'14px',
                background:'#fff', cursor:'pointer', textAlign:'left',
                display:'flex', justifyContent:'space-between',
                alignItems:'center', gap:'8px' },
  dropPanel: { position:'absolute', top:'calc(100% + 4px)', left:0, right:0,
               background:'#fff', border:'1px solid #e2e8f0',
               borderRadius:'10px', boxShadow:'0 8px 24px rgba(0,0,0,0.12)',
               zIndex:100, maxHeight:'220px', overflowY:'auto' },
  addBtn:    { width:'100%', padding:'10px', background:'transparent',
               border:'1px dashed #94a3b8', color:'#64748b',
               borderRadius:'8px', cursor:'pointer', fontSize:'14px',
               marginBottom:'14px' },
  submitBtn: { width:'100%', padding:'13px', background:'#0f6e56',
               color:'#fff', border:'none', borderRadius:'10px',
               fontSize:'15px', fontWeight:'600', cursor:'pointer' },
  err:       { color:'#e24b4a', fontSize:'13px', marginBottom:'10px',
               padding:'10px', background:'#fff5f5', borderRadius:'8px' },
  ok:        { color:'#0f6e56', fontSize:'13px', marginBottom:'10px',
               padding:'10px', background:'#f0fdf4', borderRadius:'8px' },
};

export default SalesOrders;