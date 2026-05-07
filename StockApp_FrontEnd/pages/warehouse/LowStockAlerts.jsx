import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const LowStockAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const { isMobile }        = useWindowSize();

  const load = () =>
    API.get('/stock/alerts').then(r =>
      setAlerts(Array.isArray(r.data) ? r.data : r.data?.content || [])
    ).catch(() => {});

  useEffect(() => { load(); }, []);

  const resolve = async (id) => {
    try {
      await API.put(`/stock/alerts/${id}/resolve`);
      load();
    } catch {}
  };

  if (alerts.length === 0) {
    return (
      <div>
        <h2 style={S.heading}>Low Stock Alerts</h2>
        <div style={S.empty}>
          <span style={{fontSize:'32px'}}>✅</span>
          <p style={{margin:'10px 0 4px', fontWeight:'600',
                     color:'#0f6e56', fontSize:'15px'}}>
            All Good!
          </p>
          <p style={{margin:0, color:'#64748b', fontSize:'13px'}}>
            All stock levels are healthy.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={S.heading}>
        Low Stock Alerts
        <span style={S.countBadge}>{alerts.length}</span>
      </h2>

      {isMobile
        // Mobile: improved card view
        ? (
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {alerts.map(a => {
              const deficit = a.threshold - a.currentQty;
              return (
                <div key={a.id} style={S.alertCard}>
                  {/* Header */}
                  <div style={{display:'flex', justifyContent:'space-between',
                               alignItems:'center', marginBottom:'14px'}}>
                    <div>
                      <p style={{fontWeight:'700', color:'#1e3a5f',
                                 fontSize:'15px', margin:0}}>
                        {a.product?.name}
                      </p>
                      <p style={{color:'#94a3b8', fontSize:'11px', margin:'2px 0 0'}}>
                        {new Date(a.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button style={S.resolveBtn} onClick={() => resolve(a.id)}>
                      Resolve
                    </button>
                  </div>

                  {/* Stats row */}
                  <div style={{
                    display:'grid', gridTemplateColumns:'1fr 1fr 1fr',
                    gap:'8px', marginBottom:'10px',
                  }}>
                    <div style={S.statBox}>
                      <span style={S.statKey}>Current</span>
                      <span style={{...S.statVal, color:'#e24b4a'}}>
                        {a.currentQty}
                      </span>
                    </div>
                    <div style={S.statBox}>
                      <span style={S.statKey}>Min</span>
                      <span style={S.statVal}>{a.threshold}</span>
                    </div>
                    <div style={{...S.statBox, background:'#fee2e2'}}>
                      <span style={{...S.statKey, color:'#b91c1c'}}>Deficit</span>
                      <span style={{...S.statVal, color:'#b91c1c'}}>
                        -{deficit}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div style={{
                    height:'6px', background:'#f1f5f9',
                    borderRadius:'3px', overflow:'hidden',
                  }}>
                    <div style={{
                      height:'100%', borderRadius:'3px',
                      background: '#e24b4a',
                      width:`${Math.min((a.currentQty / a.threshold) * 100, 100)}%`,
                      transition:'width 0.3s',
                    }}/>
                  </div>
                  <p style={{color:'#94a3b8', fontSize:'11px',
                             margin:'4px 0 0', textAlign:'right'}}>
                    {Math.round((a.currentQty / a.threshold) * 100)}% of threshold
                  </p>
                </div>
              );
            })}
          </div>
        )
        // Desktop: table view
        : (
          <div style={{background:'#fff', borderRadius:'10px', padding:'24px',
                       boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
                       overflowX:'auto'}}>
            <table style={{width:'100%', borderCollapse:'collapse',
                           minWidth:'500px'}}>
              <thead>
                <tr style={{background:'#fff5f5'}}>
                  {['Product','Current Qty','Threshold','Deficit',
                    'Progress','Date','Action'].map(h => (
                    <th key={h} style={{
                      padding:'10px 12px', textAlign:'left',
                      fontSize:'13px', color:'#64748b',
                      borderBottom:'1px solid #fee2e2',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {alerts.map(a => {
                  const pct = Math.min(
                    (a.currentQty / a.threshold) * 100, 100);
                  return (
                    <tr key={a.id}
                      style={{borderBottom:'1px solid #fff5f5'}}>
                      <td style={{padding:'12px', fontSize:'14px',
                                  color:'#334155', fontWeight:'600'}}>
                        {a.product?.name}
                      </td>
                      <td style={{padding:'12px'}}>
                        <span style={{color:'#e24b4a', fontWeight:'700',
                                      fontSize:'18px'}}>
                          {a.currentQty}
                        </span>
                      </td>
                      <td style={{padding:'12px', color:'#334155',
                                  fontSize:'14px'}}>
                        {a.threshold}
                      </td>
                      <td style={{padding:'12px'}}>
                        <span style={{color:'#b91c1c', fontWeight:'600',
                                      fontSize:'14px'}}>
                          -{a.threshold - a.currentQty}
                        </span>
                      </td>
                      <td style={{padding:'12px', minWidth:'100px'}}>
                        <div style={{height:'6px', background:'#f1f5f9',
                                     borderRadius:'3px', overflow:'hidden'}}>
                          <div style={{
                            height:'100%', background:'#e24b4a',
                            borderRadius:'3px', width:`${pct}%`,
                          }}/>
                        </div>
                        <span style={{color:'#94a3b8', fontSize:'11px'}}>
                          {Math.round(pct)}%
                        </span>
                      </td>
                      <td style={{padding:'12px', fontSize:'12px',
                                  color:'#64748b'}}>
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{padding:'12px'}}>
                        <button style={S.resolveBtn}
                          onClick={() => resolve(a.id)}>
                          Resolve
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      }
    </div>
  );
};

const S = {
  heading:    { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px',
                display:'flex', alignItems:'center', gap:'12px' },
  countBadge: { background:'#e24b4a', color:'#fff', borderRadius:'12px',
                padding:'3px 12px', fontSize:'14px', fontWeight:'700' },
  empty:      { background:'#f0fdf4', borderRadius:'12px', padding:'32px',
                textAlign:'center' },
  alertCard:  { background:'#fff', borderRadius:'12px', padding:'16px',
                boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
                border:'1px solid #fee2e2' },
  statBox:    { background:'#f8fafc', borderRadius:'8px',
                padding:'8px 10px' },
  statKey:    { display:'block', color:'#94a3b8', fontSize:'10px',
                fontWeight:'700', textTransform:'uppercase',
                marginBottom:'2px' },
  statVal:    { display:'block', fontWeight:'700', fontSize:'20px',
                color:'#334155' },
  resolveBtn: { background:'#e1f5ee', color:'#085041', border:'none',
                padding:'7px 14px', borderRadius:'8px', cursor:'pointer',
                fontSize:'13px', fontWeight:'600', whiteSpace:'nowrap',
                flexShrink:0 },
};

export default LowStockAlerts;