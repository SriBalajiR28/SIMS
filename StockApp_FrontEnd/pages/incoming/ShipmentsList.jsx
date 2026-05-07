import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const ShipmentsList = () => {
  const [shipments, setShipments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/incoming/shipments').then(r => setShipments(r.data));
  }, []);

  const approve = async (id) => {
    if (!window.confirm('Approve this shipment? Stock will be updated.')) return;
    await API.put(`/incoming/approve/${id}`);
    API.get('/incoming/shipments').then(r => setShipments(r.data));
  };

  const reject = async (id) => {
    const reason = window.prompt('Enter rejection reason:');
    if (!reason) return;
    await API.put(`/incoming/reject/${id}`, { reason });
    API.get('/incoming/shipments').then(r => setShipments(r.data));
  };

  const statusColor = (s) => ({
    PENDING:  '#ba7517',
    APPROVED: '#0f6e56',
    REJECTED: '#b91c1c',
  }[s] || '#64748b');

  return (
    <div>
      <h2 style={styles.heading}>Incoming Shipments</h2>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {['ID','Order ID','Status','Notes','Received At','Actions'].map(h=>(
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shipments.map(s => (
              <tr key={s.id} style={styles.tr}>
                <td style={styles.td}>#{s.id}</td>
                <td style={styles.td}>Order #{s.purchaseOrder?.id}</td>
                <td style={styles.td}>
                  <span style={{...styles.badge, background: statusColor(s.status)}}>
                    {s.status}
                  </span>
                </td>
                <td style={styles.td}>{s.inspectionNotes || '—'}</td>
                <td style={styles.td}>
                  {s.receivedAt ? new Date(s.receivedAt).toLocaleString() : '—'}
                </td>
                <td style={styles.td}>
                  {s.status === 'PENDING' && <>
                    <button style={styles.approveBtn} onClick={()=>approve(s.id)}>
                      Approve
                    </button>
                    <button style={styles.rejectBtn} onClick={()=>reject(s.id)}>
                      Reject
                    </button>
                  </>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const styles = {
  heading:    { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:       { background:'#fff', borderRadius:'10px', padding:'24px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflowX:'auto' },
  table:      { width:'100%', borderCollapse:'collapse' },
  thead:      { background:'#f8fafc' },
  th:         { padding:'10px 12px', textAlign:'left', fontSize:'13px',
                color:'#64748b', borderBottom:'1px solid #e2e8f0' },
  tr:         { borderBottom:'1px solid #f1f5f9' },
  td:         { padding:'10px 12px', fontSize:'14px', color:'#334155' },
  badge:      { color:'#fff', padding:'2px 10px', borderRadius:'10px',
                fontSize:'12px', fontWeight:'600' },
  approveBtn: { background:'#e1f5ee', color:'#085041', border:'none',
                padding:'5px 12px', borderRadius:'6px', cursor:'pointer',
                fontSize:'13px', fontWeight:'600', marginRight:'6px' },
  rejectBtn:  { background:'#fee2e2', color:'#b91c1c', border:'none',
                padding:'5px 12px', borderRadius:'6px', cursor:'pointer',
                fontSize:'13px', fontWeight:'600' },
};

export default ShipmentsList;