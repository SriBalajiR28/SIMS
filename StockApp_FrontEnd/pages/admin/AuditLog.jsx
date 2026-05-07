import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const { isMobile } = useWindowSize();

  useEffect(() => {
    API.get('/admin/audit').then(r => {
      setLogs(Array.isArray(r.data) ? r.data : r.data?.content || []);
    }).catch(() => { });
  }, []);

  const actionColor = (action) => {
    if (action?.includes('DELETE')) return { bg: '#fee2e2', color: '#b91c1c' };
    if (action?.includes('CREATE')) return { bg: '#dcfce7', color: '#166534' };
    if (action?.includes('UPDATE')) return { bg: '#eef2ff', color: '#4f46e5' };
    if (action?.includes('APPROVE')) return { bg: '#f0fdf4', color: '#0f6e56' };
    if (action?.includes('REJECT')) return { bg: '#fff7ed', color: '#c2410c' };
    return { bg: '#f1f5f9', color: '#475569' };
  };

  return (
    <div>
      <h2 style={S.heading}>
        Audit Log
        <span style={{
          color: '#64748b', fontSize: '14px', fontWeight: '400',
          marginLeft: '8px'
        }}>
          {/* ({logs.length} entries) */}
        </span>
      </h2>

      {isMobile
        // Mobile: card view
        ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {logs.map(l => {
              const ac = actionColor(l.action);
              const isExp = expanded === l.id;
              return (
                <div key={l.id} style={S.mobileCard}
                  onClick={() => setExpanded(isExp ? null : l.id)}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'flex-start', gap: '8px'
                  }}>
                    <span style={{
                      ...S.actionBadge,
                      background: ac.bg, color: ac.color,
                      flexShrink: 0,
                    }}>
                      {l.action}
                    </span>
                    <span style={{
                      color: '#94a3b8', fontSize: '11px',
                      whiteSpace: 'nowrap'
                    }}>
                      {new Date(l.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{
                    color: '#334155', fontSize: '13px',
                    margin: '8px 0 4px', fontWeight: '500',
                    wordBreak: 'break-all'
                  }}>
                    {l.userEmail || '—'}
                  </p>
                  <div style={{
                    display: 'flex', gap: '8px',
                    flexWrap: 'wrap', marginBottom: '6px'
                  }}>
                    <span style={S.entityBadge}>{l.entity}</span>
                    {l.entityId && (
                      <span style={{ ...S.entityBadge, background: '#f1f5f9' }}>
                        #{l.entityId}
                      </span>
                    )}
                  </div>
                  {/* Details expandable */}
                  {l.details && (
                    <div style={{
                      background: '#f8fafc', borderRadius: '6px',
                      padding: '8px 10px', fontSize: '12px',
                      color: '#64748b', wordBreak: 'break-all',
                      maxHeight: isExp ? 'none' : '40px',
                      overflow: isExp ? 'visible' : 'hidden',
                    }}>
                      {l.details}
                    </div>
                  )}
                  {l.details && l.details.length > 60 && (
                    <button style={{
                      background: 'transparent', border: 'none',
                      color: '#4f46e5', fontSize: '11px', cursor: 'pointer',
                      padding: '4px 0', fontWeight: '600',
                    }}>
                      {isExp ? 'Show less ▲' : 'Show more ▼'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
        // Desktop/Tablet: table with proper column sizing
        : (
          <div style={{
            background: '#fff', borderRadius: '10px', padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflowX: 'auto'
          }}>
            <table style={{
              width: '100%', borderCollapse: 'collapse',
              tableLayout: 'fixed',
            }}>
              <colgroup>
                <col style={{ width: '18%' }} />
                <col style={{ width: '17%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '35%' }} />
                <col style={{ width: '17%' }} />
              </colgroup>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['User', 'Action', 'Entity', 'Details', 'Time'].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(l => {
                  const ac = actionColor(l.action);
                  const isExp = expanded === l.id;
                  return (
                    <tr key={l.id} style={{
                      ...S.tr,
                      cursor: 'pointer',
                      background: isExp ? '#fafbff' : '#fff',
                    }}
                      onClick={() => setExpanded(isExp ? null : l.id)}>
                      <td style={{ ...S.td, wordBreak: 'break-all' }}>
                        {l.userEmail || '—'}
                      </td>
                      <td style={S.td}>
                        <span style={{
                          ...S.actionBadge,
                          background: ac.bg, color: ac.color,
                        }}>
                          {l.action}
                        </span>
                      </td>
                      <td style={S.td}>
                        <span style={S.entityBadge}>{l.entity}</span>
                      </td>
                      <td style={{
                        ...S.td,
                        wordBreak: 'break-all',
                        whiteSpace: isExp ? 'normal' : 'nowrap',
                        overflow: isExp ? 'visible' : 'hidden',
                        textOverflow: isExp ? 'unset' : 'ellipsis',
                        maxWidth: '0',
                      }}>
                        <span title={l.details}>{l.details || '—'}</span>
                        {!isExp && l.details?.length > 40 && (
                          <span style={{
                            color: '#4f46e5', fontSize: '11px',
                            marginLeft: '4px'
                          }}>···</span>
                        )}
                      </td>
                      <td style={{
                        ...S.td, color: '#94a3b8', fontSize: '12px',
                        whiteSpace: 'nowrap'
                      }}>
                        {new Date(l.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p style={{
              color: '#94a3b8', fontSize: '12px',
              textAlign: 'center', marginTop: '12px'
            }}>
              Click any row to expand details
            </p>
          </div>
        )
      }
    </div>
  );
};

const S = {
  heading: {
    color: '#1e3a5f', marginBottom: '20px', fontSize: '22px',
    display: 'flex', alignItems: 'baseline', gap: '8px'
  },
  mobileCard: {
    background: '#fff', borderRadius: '10px', padding: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    cursor: 'pointer'
  },
  th: {
    padding: '10px 12px', textAlign: 'left', fontSize: '12px',
    color: '#64748b', borderBottom: '1px solid #e2e8f0',
    fontWeight: '700'
  },
  tr: {
    borderBottom: '1px solid #f1f5f9',
    transition: 'background 0.1s'
  },
  td: {
    padding: '10px 12px', fontSize: '13px', color: '#334155',
    verticalAlign: 'top'
  },
  actionBadge: {
    padding: '3px 8px', borderRadius: '6px', fontSize: '11px',
    fontWeight: '700', display: 'inline-block',
    whiteSpace: 'nowrap'
  },
  entityBadge: {
    background: '#eef2ff', color: '#4f46e5', padding: '2px 8px',
    borderRadius: '6px', fontSize: '11px', fontWeight: '600',
    display: 'inline-block'
  },
};

export default AuditLog;