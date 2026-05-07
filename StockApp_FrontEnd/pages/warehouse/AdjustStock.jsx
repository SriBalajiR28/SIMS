import React, { useEffect, useState, useRef } from 'react';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const AdjustStock = () => {
  const [products, setProducts]         = useState([]);
  const [selectedId, setSelectedId]     = useState('');
  const [productName, setProductName]   = useState('');
  const [quantity, setQuantity]         = useState('');
  const [reason, setReason]             = useState('');
  const [type, setType]                 = useState('add');
  const [currentStock, setCurrentStock] = useState(null);
  const [error, setError]               = useState('');
  const [success, setSuccess]           = useState('');
  const [loading, setLoading]           = useState(false);
  const [dropOpen, setDropOpen]         = useState(false);
  const [search, setSearch]             = useState('');
  const dropRef                         = useRef(null);
  const { isMobile }                    = useWindowSize();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    API.get('/stock', { params:{ limit:100 } }).then(r => {
      const d = r.data;
      setProducts(Array.isArray(d) ? d : d?.items || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedId) { setCurrentStock(null); setProductName(''); return; }
    API.get(`/stock/${selectedId}`)
       .then(r => { setCurrentStock(r.data.quantity ?? 0); })
       .catch(() => {});
  }, [selectedId]);

  const selectProduct = (p) => {
    setSelectedId(String(p.id));
    setProductName(p.name);
    setCurrentStock(p.quantity ?? 0);
    setDropOpen(false);
    setSearch('');
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const newStock = () => {
    const q = parseInt(quantity) || 0;
    if (currentStock === null) return null;
    return type === 'add' ? currentStock + q : currentStock - q;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const qty = type === 'subtract'
        ? -Math.abs(parseInt(quantity))
        :  Math.abs(parseInt(quantity));
      await API.post(`/stock/${selectedId}/adjust`, { quantity:qty, reason });
      setSuccess(`Successfully ${type==='add'?'added':'removed'} ${Math.abs(qty)} unit(s) ${type==='add'?'to':'from'} "${productName}".`);
      setSelectedId(''); setProductName(''); setQuantity('');
      setReason(''); setType('add'); setCurrentStock(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to adjust stock.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h2 style={S.heading}>Adjust Stock</h2>

      <div style={{...S.card, maxWidth: isMobile ? '100%' : '560px'}}>
        <form onSubmit={submit}>

          {/* ── Custom Product Dropdown ── */}
          <label style={S.lbl}>Select Product</label>
          <div ref={dropRef} style={{ position:'relative', marginBottom:'14px' }}>

            {/* Trigger button */}
            <button type="button"
              style={{
                ...S.dropTrigger,
                borderColor: dropOpen ? '#4f46e5' : '#e2e8f0',
                boxShadow: dropOpen ? '0 0 0 3px rgba(79,70,229,0.1)' : 'none',
              }}
              onClick={() => setDropOpen(!dropOpen)}>
              <span style={{
                color: selectedId ? '#1e3a5f' : '#94a3b8',
                overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
              }}>
                {productName || 'Choose a product...'}
              </span>
              <span style={{
                color:'#64748b', fontSize:'12px', flexShrink:0,
                transform: dropOpen ? 'rotate(180deg)' : 'none',
                transition:'transform 0.2s',
              }}>▼</span>
            </button>

            {/* Dropdown panel — contained inside parent */}
            {dropOpen && (
              <div style={S.dropPanel}>
                {/* Search inside dropdown */}
                <div style={{padding:'8px', borderBottom:'1px solid #f1f5f9'}}>
                  <input
                    style={{
                      width:'100%', padding:'8px 10px', borderRadius:'6px',
                      border:'1px solid #e2e8f0', fontSize:'13px',
                      boxSizing:'border-box',
                    }}
                    placeholder="Search product..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    autoFocus
                  />
                </div>

                {filteredProducts.length === 0
                  ? <p style={{color:'#94a3b8', padding:'14px',
                               textAlign:'center', fontSize:'13px'}}>
                      No products found
                    </p>
                  : filteredProducts.map(p => (
                      <div key={p.id}
                        style={{
                          padding:'11px 14px',
                          borderBottom:'1px solid #f8fafc',
                          cursor:'pointer',
                          background: selectedId===String(p.id) ? '#eef2ff' : '#fff',
                          transition:'background 0.1s',
                        }}
                        onMouseEnter={e => {
                          if (selectedId!==String(p.id))
                            e.currentTarget.style.background='#f8fafc';
                        }}
                        onMouseLeave={e => {
                          if (selectedId!==String(p.id))
                            e.currentTarget.style.background='#fff';
                        }}
                        onClick={() => selectProduct(p)}>
                        <div style={{display:'flex', justifyContent:'space-between',
                                     alignItems:'center', gap:'8px'}}>
                          <span style={{
                            fontWeight:'600', fontSize:'14px',
                            color: selectedId===String(p.id) ? '#4f46e5' : '#1e3a5f',
                          }}>
                            {p.name}
                          </span>
                          <span style={{
                            fontSize:'12px', color:'#94a3b8',
                            flexShrink:0, whiteSpace:'nowrap',
                          }}>
                            Stock: {p.quantity ?? 0}
                          </span>
                        </div>
                        {p.category && (
                          <span style={{fontSize:'11px', color:'#94a3b8'}}>
                            {p.category}
                          </span>
                        )}
                      </div>
                    ))
                }
              </div>
            )}
          </div>

          {/* Current stock info */}
          {currentStock !== null && selectedId && (
            <div style={S.stockInfo}>
              <div style={{display:'flex', justifyContent:'space-between',
                           alignItems:'center'}}>
                <span style={{color:'#0f6e56', fontSize:'13px', fontWeight:'600'}}>
                  {productName}
                </span>
                <span style={{color:'#0f6e56', fontSize:'13px'}}>
                  Current: <strong>{currentStock} units</strong>
                </span>
              </div>
              {quantity && (
                <div style={{marginTop:'8px', paddingTop:'8px',
                             borderTop:'1px solid #bbf7d0',
                             display:'flex', justifyContent:'space-between'}}>
                  <span style={{color:'#64748b', fontSize:'12px'}}>
                    After adjustment:
                  </span>
                  <span style={{
                    fontWeight:'700', fontSize:'14px',
                    color:(newStock()??0) < 0 ? '#e24b4a' : '#0f6e56',
                  }}>
                    {newStock() ?? 0} units
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Type toggle */}
          <label style={S.lbl}>Adjustment Type</label>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr',
                       gap:'10px', marginBottom:'16px'}}>
            {[
              { val:'add',      label:'+ Add Stock',    color:'#0f6e56' },
              { val:'subtract', label:'− Remove Stock', color:'#e24b4a' },
            ].map(t => (
              <button key={t.val} type="button"
                style={{
                  padding:'12px 8px', border:'none', borderRadius:'10px',
                  cursor:'pointer', fontSize:'14px', fontWeight:'600',
                  background: type===t.val ? t.color : '#f1f5f9',
                  color:      type===t.val ? '#fff'   : '#334155',
                  transition:'all 0.15s',
                }}
                onClick={() => setType(t.val)}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Quantity */}
          <label style={S.lbl}>Quantity</label>
          <input style={S.input} type="number"
            placeholder="Enter quantity" min="1"
            value={quantity}
            onChange={e => setQuantity(e.target.value)} required/>

          {/* Warning */}
          {type==='subtract' && quantity && currentStock!==null
            && parseInt(quantity) > currentStock && (
            <div style={{...S.err, marginTop:'-8px', marginBottom:'12px'}}>
              ⚠️ Cannot remove {quantity} units. Only {currentStock} available.
            </div>
          )}

          {/* Reason */}
          <label style={S.lbl}>Reason (mandatory)</label>
          <textarea style={{...S.input, height:'90px', resize:'vertical'}}
            placeholder="e.g. Damaged goods, Manual restock, Count correction..."
            value={reason}
            onChange={e => setReason(e.target.value)} required/>

          {error   && <p style={S.err}>{error}</p>}
          {success && <p style={S.ok}>{success}</p>}

          <button type="submit"
            style={{
              width:'100%', padding:'13px', color:'#fff', border:'none',
              borderRadius:'10px', fontSize:'15px', fontWeight:'600',
              background: type==='add' ? '#0f6e56' : '#e24b4a',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
            disabled={loading}>
            {loading ? 'Adjusting...' : type==='add' ? '+ Add Stock' : '− Remove Stock'}
          </button>
        </form>
      </div>

      {/* Tips */}
      <div style={{background:'#f8fafc', borderRadius:'10px',
                   padding:'14px 16px', border:'1px solid #e2e8f0'}}>
        <p style={{color:'#64748b', fontWeight:'700', fontSize:'12px',
                   margin:'0 0 6px', textTransform:'uppercase',
                   letterSpacing:'0.5px'}}>
          When to adjust stock
        </p>
        <p style={{color:'#94a3b8', fontSize:'12px', margin:'2px 0 0'}}>
          + Add: Manual restock, found items, count correction (up)
        </p>
        <p style={{color:'#94a3b8', fontSize:'12px', margin:'2px 0 0'}}>
          − Remove: Damaged goods, loss, count correction (down)
        </p>
      </div>
    </div>
  );
};

const S = {
  heading:    { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:       { background:'#fff', borderRadius:'12px', padding:'20px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)', marginBottom:'16px' },
  lbl:        { display:'block', color:'#64748b', fontSize:'13px',
                fontWeight:'600', marginBottom:'6px' },
  input:      { width:'100%', padding:'11px 12px', borderRadius:'8px',
                border:'1px solid #e2e8f0', fontSize:'14px',
                marginBottom:'14px', boxSizing:'border-box' },
  dropTrigger:{ width:'100%', padding:'11px 14px', borderRadius:'8px',
                border:'2px solid #e2e8f0', fontSize:'14px',
                background:'#fff', cursor:'pointer', textAlign:'left',
                display:'flex', justifyContent:'space-between',
                alignItems:'center', gap:'8px',
                transition:'border-color 0.2s, box-shadow 0.2s' },
  dropPanel:  { position:'absolute', top:'calc(100% + 4px)', left:0,
                right:0, background:'#fff', border:'1px solid #e2e8f0',
                borderRadius:'10px', boxShadow:'0 8px 24px rgba(0,0,0,0.12)',
                zIndex:100, maxHeight:'240px', overflowY:'auto' },
  stockInfo:  { background:'#f0fdf4', border:'1px solid #bbf7d0',
                borderRadius:'8px', padding:'10px 14px', marginBottom:'14px' },
  err:        { color:'#e24b4a', fontSize:'13px', marginBottom:'10px',
                padding:'10px', background:'#fff5f5', borderRadius:'8px' },
  ok:         { color:'#0f6e56', fontSize:'13px', marginBottom:'10px',
                padding:'10px', background:'#f0fdf4', borderRadius:'8px' },
};

export default AdjustStock;