import React, { useEffect, useState } from 'react';
import API from '../../api/axios';

const SalesHistory = () => {
  const [data, setData]   = useState({ content:[], totalElements:0 });
  const [page, setPage]   = useState(1);
  const limit = 20;

  useEffect(() => {
    API.get('/sales/orders', { params:{ page, limit } })
       .then(r => setData(r.data));
  }, [page]);

  const totalPages = Math.ceil(data.totalElements / limit) || 1;

  return (
    <div>
      <h2 style={styles.heading}>Sales History</h2>
      <div style={styles.card}>
        {(!data.content || data.content.length === 0)
          ? <p style={styles.empty}>No sales recorded yet.</p>
          : (
            <>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    {['Sale ID','Customer','Items','Total Amount','Date'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.content.map(s => (
                    <tr key={s.id} style={styles.tr}>
                      <td style={styles.td}>#{s.id}</td>
                      <td style={styles.td}>{s.customer || '—'}</td>
                      <td style={styles.td}>{s.items?.length || 0} item(s)</td>
                      <td style={styles.td}>
                        <span style={styles.amount}>
                          ₹{Number(s.totalAmount).toFixed(2)}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {new Date(s.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={styles.pagination}>
                <button style={styles.pageBtn}
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}>
                  ← Prev
                </button>
                <span style={styles.pageInfo}>
                  Page {page} of {totalPages}
                </span>
                <button style={styles.pageBtn}
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => p + 1)}>
                  Next →
                </button>
              </div>
            </>
          )
        }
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
  amount:     { color:'#0f6e56', fontWeight:'700', fontSize:'15px' },
  empty:      { color:'#94a3b8', textAlign:'center', padding:'32px' },
  pagination: { display:'flex', justifyContent:'center', alignItems:'center',
                gap:'16px', marginTop:'20px' },
  pageBtn:    { padding:'8px 18px', border:'1px solid #e2e8f0',
                borderRadius:'8px', cursor:'pointer', background:'#fff',
                fontSize:'14px' },
  pageInfo:   { color:'#64748b', fontSize:'13px' },
};

export default SalesHistory;