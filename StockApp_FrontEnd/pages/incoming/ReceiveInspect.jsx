import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const ReceiveInspect = () => {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [orderDetails,  setOrderDetails]  = useState(null);
  const [notes, setNotes]                 = useState('');
  const [error, setError]                 = useState('');
  const [success, setSuccess]             = useState('');
  const [loading, setLoading]             = useState(false);
  const navigate   = useNavigate();
  const { isMobile } = useWindowSize();

  useEffect(() => {
    API.get('/purchase/orders/pending').then(r => {
      const data = r.data;
      if (Array.isArray(data)) setPendingOrders(data);
      else if (data?.content) setPendingOrders(data.content);
      else setPendingOrders([]);
    }).catch(() => setPendingOrders([]));
  }, []);

  useEffect(() => {
    if (!selectedOrder) { setOrderDetails(null); return; }
    API.get(`/purchase/orders/${selectedOrder}`)
       .then(r => setOrderDetails(r.data))
       .catch(() => setOrderDetails(null));
  }, [selectedOrder]);

  const handleReceive = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await API.post(`/incoming/receive/${selectedOrder}`, { notes });
      setSuccess('Shipment received! Redirecting to shipments...');
      setTimeout(() => navigate('/incoming/shipments'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to receive shipment.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h2 style={S.heading}>Receive & Inspect</h2>

      <div style={S.card}>
        <form onSubmit={handleReceive}>

          {/* Select Purchase Order */}
          <label style={S.lbl}>Select Purchase Order</label>

          {pendingOrders.length === 0 ? (
            <div style={S.emptyBox}>
              <span style={{fontSize:'24px'}}>📦</span>
              <p style={{margin:'8px 0 4px', fontWeight:'600',
                         color:'#334155', fontSize:'14px'}}>
                No Pending Orders
              </p>
              <p style={{margin:0, color:'#94a3b8', fontSize:'13px'}}>
                Create a purchase order first
              </p>
            </div>
          ) : (
            <>
              {/* Mobile: card selection instead of dropdown */}
              {isMobile ? (
                <div style={{display:'flex', flexDirection:'column',
                             gap:'8px', marginBottom:'16px'}}>
                  {pendingOrders.map(o => (
                    <div key={o.id}
                      onClick={() => setSelectedOrder(String(o.id))}
                      style={{
                        padding:'12px 14px',
                        borderRadius:'8px',
                        border:`2px solid ${
                          selectedOrder === String(o.id)
                            ? '#4f46e5' : '#e2e8f0'
                        }`,
                        background: selectedOrder === String(o.id)
                          ? '#eef2ff' : '#fff',
                        cursor:'pointer',
                        display:'flex',
                        justifyContent:'space-between',
                        alignItems:'center',
                      }}>
                      <div>
                        <p style={{
                          fontWeight:'600', margin:0, fontSize:'14px',
                          color: selectedOrder === String(o.id)
                            ? '#4f46e5' : '#1e3a5f',
                        }}>
                          Order #{o.id}
                        </p>
                        <p style={{margin:'2px 0 0', fontSize:'12px',
                                   color:'#64748b'}}>
                          {o.supplier} · {o.items?.length || 0} item(s)
                        </p>
                      </div>
                      {selectedOrder === String(o.id) && (
                        <span style={{color:'#4f46e5', fontWeight:'700',
                                      fontSize:'18px'}}>✓</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                // Desktop: standard dropdown
                <select style={S.input} value={selectedOrder}
                  onChange={e => setSelectedOrder(e.target.value)} required>
                  <option value="">Choose a pending order...</option>
                  {pendingOrders.map(o => (
                    <option key={o.id} value={o.id}>
                      Order #{o.id} — {o.supplier}
                      ({o.items?.length || 0} items)
                    </option>
                  ))}
                </select>
              )}

              {/* Order detail preview */}
              {orderDetails && (
                <div style={S.orderBox}>
                  <div style={{display:'flex', justifyContent:'space-between',
                               alignItems:'center', marginBottom:'10px'}}>
                    <p style={{fontWeight:'700', color:'#1e3a5f',
                               margin:0, fontSize:'14px'}}>
                      Order #{orderDetails.id}
                    </p>
                    <span style={S.supplierBadge}>
                      {orderDetails.supplier}
                    </span>
                  </div>

                  {orderDetails.items?.length > 0 && (
                    <div style={{overflowX:'auto'}}>
                      <table style={{width:'100%', borderCollapse:'collapse',
                                     minWidth: isMobile ? '280px' : 'auto'}}>
                        <thead>
                          <tr style={{background:'#f8fafc'}}>
                            {['Product', 'Expected Qty'].map(h => (
                              <th key={h} style={S.th}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {orderDetails.items.map(item => (
                            <tr key={item.id}
                              style={{borderBottom:'1px solid #f1f5f9'}}>
                              <td style={S.td}>
                                {item.product?.name || '—'}
                              </td>
                              <td style={{...S.td, fontWeight:'600',
                                          color:'#4f46e5'}}>
                                {item.expectedQty}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Inspection Notes */}
          <label style={S.lbl}>Inspection Notes</label>
          <textarea
            style={{...S.input, height:'100px', resize:'vertical'}}
            placeholder="Add any inspection notes or discrepancies found..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />

          {error   && <p style={S.err}>{error}</p>}
          {success && <p style={S.ok}>{success}</p>}

          <button type="submit" style={{
            ...S.submitBtn,
            opacity: (!selectedOrder || loading) ? 0.6 : 1,
            cursor:  (!selectedOrder || loading) ? 'not-allowed' : 'pointer',
          }}
            disabled={loading || !selectedOrder}>
            {loading
              ? 'Processing...'
              : '📥 Submit Shipment for Review'}
          </button>
        </form>
      </div>

      {/* Help card
      <div style={{
        background:'#eef2ff', borderRadius:'10px', padding:'14px 16px',
        border:'1px solid #c7d2fe',
      }}>
        <p style={{color:'#4f46e5', fontWeight:'700', fontSize:'13px',
                   margin:'0 0 4px'}}>
          How it works
        </p>
        <p style={{color:'#6366f1', fontSize:'12px', margin:'0 0 2px'}}>
          1. Select a pending purchase order above
        </p>
        <p style={{color:'#6366f1', fontSize:'12px', margin:'0 0 2px'}}>
          2. Add inspection notes if needed
        </p>
        <p style={{color:'#6366f1', fontSize:'12px', margin:0}}>
          3. Submit → then Approve or Reject in Shipments
        </p>
      </div> */}
    </div>
  );
};

const S = {
  heading:      { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:         { background:'#fff', borderRadius:'12px', padding:'20px',
                  boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
                  marginBottom:'16px' },
  lbl:          { display:'block', color:'#64748b', fontSize:'13px',
                  fontWeight:'600', marginBottom:'8px' },
  input:        { width:'100%', padding:'11px 12px', borderRadius:'8px',
                  border:'1px solid #e2e8f0', fontSize:'14px',
                  marginBottom:'14px', boxSizing:'border-box',
                  background:'#fff' },
  emptyBox:     { background:'#f8fafc', borderRadius:'10px',
                  padding:'24px', textAlign:'center',
                  marginBottom:'14px', border:'1px dashed #e2e8f0' },
  orderBox:     { background:'#f8fafc', borderRadius:'10px', padding:'14px',
                  marginBottom:'14px', border:'1px solid #e2e8f0' },
  supplierBadge:{ background:'#eef2ff', color:'#4f46e5', padding:'3px 10px',
                  borderRadius:'8px', fontSize:'12px', fontWeight:'600' },
  th:           { padding:'8px 10px', textAlign:'left', fontSize:'12px',
                  color:'#64748b', borderBottom:'1px solid #e2e8f0' },
  td:           { padding:'8px 10px', fontSize:'13px', color:'#334155' },
  submitBtn:    { width:'100%', padding:'13px', background:'#993C1D',
                  color:'#fff', border:'none', borderRadius:'10px',
                  fontSize:'15px', fontWeight:'600', marginTop:'4px' },
  err:          { color:'#e24b4a', fontSize:'13px', marginBottom:'10px',
                  padding:'10px', background:'#fff5f5',
                  borderRadius:'8px' },
  ok:           { color:'#0f6e56', fontSize:'13px', marginBottom:'10px',
                  padding:'10px', background:'#f0fdf4',
                  borderRadius:'8px' },
};

export default ReceiveInspect;