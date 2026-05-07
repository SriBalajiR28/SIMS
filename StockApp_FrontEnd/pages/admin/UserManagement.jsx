import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useWindowSize } from '../../hooks/useWindowSize';

const ALL_MODULES = [
  { value:'PURCHASE_SALES', label:'Purchase & Sales', color:'#4f46e5',
    desc:'Create orders & record sales' },
  { value:'WAREHOUSE',      label:'Warehouse Manager', color:'#185FA5',
    desc:'Manage stock & alerts' },
  { value:'INCOMING',       label:'Incoming Manager',  color:'#993C1D',
    desc:'Receive & inspect shipments' },
];

const UserManagement = () => {
  const { isMobile } = useWindowSize();
  const [users, setUsers]     = useState([]);
  const [form, setForm]       = useState({
    email:'', username:'', selectedModules:['PURCHASE_SALES']
  });
  const [editUser, setEditUser]     = useState(null);
  const [editModules, setEditModules] = useState([]);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const loadUsers = () => {
    API.get('/admin/users').then(r => {
      const d = r.data;
      setUsers(Array.isArray(d) ? d : d?.content || []);
    }).catch(() => {});
  };

  useEffect(() => { loadUsers(); }, []);

  const toggleModule = (val) => {
    setForm(prev => {
      const has = prev.selectedModules.includes(val);
      const upd = has
        ? prev.selectedModules.filter(m => m !== val)
        : [...prev.selectedModules, val];
      return { ...prev, selectedModules: upd.length ? upd : [val] };
    });
  };

  const toggleEditModule = (val) => {
    setEditModules(prev => {
      const has = prev.includes(val);
      const upd = has ? prev.filter(m => m !== val) : [...prev, val];
      return upd.length ? upd : [val];
    });
  };

  const createUser = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    try {
      await API.post('/admin/users', {
        email:        form.email,
        username:     form.username,
        userModules:  form.selectedModules.join(','),
        restrictions: { view_stock:true, add_stock:false,
                        edit_stock:false, delete_stock:false },
      });
      setSuccess('User created! Credentials emailed.');
      setForm({ email:'', username:'', selectedModules:['PURCHASE_SALES'] });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create user.');
    }
  };

  const startEdit = (user) => {
    setEditUser(user);
    const mods = user.userModules
      ? user.userModules.split(',').map(m => m.trim())
      : ['PURCHASE_SALES'];
    setEditModules(mods);
  };

  const saveEdit = async () => {
    try {
      await API.put(`/admin/users/${editUser.id}`, {
        userModules: editModules.join(',')
      });
      setEditUser(null);
      setSuccess(`Updated ${editUser.name || editUser.email}`);
      loadUsers();
      setTimeout(() => setSuccess(''), 2500);
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed.');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  const getColor = (val) =>
    ALL_MODULES.find(m => m.value === val?.trim())?.color || '#64748b';

  const getLabel = (val) =>
    ALL_MODULES.find(m => m.value === val?.trim())?.label || val;

  return (
    <div>
      <h2 style={S.heading}>User Management</h2>

      {error   && <p style={S.err}>{error}</p>}
      {success && <p style={S.ok}>{success}</p>}

      {/* ── Edit Modal ── */}
      {editUser && (
        <div style={S.overlay}>
          <div style={{...S.modal, width: isMobile ? '92%' : '480px'}}>
            <h3 style={S.modalTitle}>
              Change Modules
            </h3>
            <p style={{color:'#64748b', fontSize:'13px', marginBottom:'16px'}}>
              {editUser.name || editUser.email}
            </p>
            <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
              {ALL_MODULES.map(m => {
                const sel = editModules.includes(m.value);
                return (
                  <div key={m.value}
                    style={{
                      display:'flex', alignItems:'center', gap:'12px',
                      padding:'14px', borderRadius:'10px', cursor:'pointer',
                      border:`2px solid ${sel ? m.color : '#e2e8f0'}`,
                      background: sel ? m.color + '15' : '#fff',
                    }}
                    onClick={() => toggleEditModule(m.value)}>
                    <div style={{
                      width:'20px', height:'20px', borderRadius:'4px',
                      flexShrink:0, display:'flex', alignItems:'center',
                      justifyContent:'center',
                      background: sel ? m.color : '#fff',
                      border:`2px solid ${sel ? m.color : '#94a3b8'}`,
                    }}>
                      {sel && <span style={{color:'#fff',fontSize:'12px',fontWeight:'700'}}>✓</span>}
                    </div>
                    <div>
                      <p style={{fontWeight:'600', fontSize:'14px',
                                 color: sel ? m.color : '#334155', margin:0}}>
                        {m.label}
                      </p>
                      <p style={{color:'#94a3b8', fontSize:'12px', margin:0}}>
                        {m.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{display:'flex', gap:'10px', marginTop:'20px'}}>
              <button style={S.primaryBtn} onClick={saveEdit}>
                Save Changes
              </button>
              <button style={S.cancelBtn} onClick={() => setEditUser(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Create Form ── */}
      <div style={S.card}>
        <h3 style={S.sub}>Create New User</h3>
        <form onSubmit={createUser}>
          {/* Email + Username — stacked on mobile */}
          <div style={{
            display:'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap:'12px', marginBottom:'16px',
          }}>
            <div>
              <label style={S.lbl}>Email *</label>
              <input style={S.input} type="email"
                placeholder="user@example.com"
                value={form.email}
                onChange={e => setForm({...form, email:e.target.value})}
                required/>
            </div>
            <div>
              <label style={S.lbl}>Username</label>
              <input style={S.input}
                placeholder="optional"
                value={form.username}
                onChange={e => setForm({...form, username:e.target.value})}/>
            </div>
          </div>

          <label style={S.lbl}>
            Assign Module(s)
            <span style={{color:'#94a3b8', fontWeight:'400',
                          fontSize:'12px', marginLeft:'6px'}}>
              select one or more
            </span>
          </label>

          {/* Module cards — 1 column on mobile, 3 on desktop */}
          <div style={{
            display:'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)',
            gap:'10px', marginBottom:'16px',
          }}>
            {ALL_MODULES.map(m => {
              const sel = form.selectedModules.includes(m.value);
              return (
                <div key={m.value}
                  style={{
                    display:'flex', alignItems:'center', gap:'10px',
                    padding:'12px', borderRadius:'10px', cursor:'pointer',
                    border:`2px solid ${sel ? m.color : '#e2e8f0'}`,
                    background: sel ? m.color + '15' : '#fff',
                    userSelect:'none',
                  }}
                  onClick={() => toggleModule(m.value)}>
                  <div style={{
                    width:'18px', height:'18px', borderRadius:'4px',
                    flexShrink:0, display:'flex', alignItems:'center',
                    justifyContent:'center',
                    background: sel ? m.color : '#fff',
                    border:`2px solid ${sel ? m.color : '#94a3b8'}`,
                  }}>
                    {sel && <span style={{color:'#fff',fontSize:'11px',fontWeight:'700'}}>✓</span>}
                  </div>
                  <div>
                    <p style={{fontWeight:'600', fontSize:'13px',
                               color: sel ? m.color : '#334155', margin:0}}>
                      {m.label}
                    </p>
                    <p style={{color:'#94a3b8', fontSize:'11px', margin:0}}>
                      {m.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <button type="submit" style={S.primaryBtn}>
            Create User
          </button>
        </form>
      </div>

      {/* ── Users List ── */}
      <div style={S.card}>
        <h3 style={S.sub}>All Users ({users.length})</h3>

        {isMobile
          // Mobile: card list
          ? (
            <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
              {Array.isArray(users) && users.map(u => (
                <div key={u.id} style={S.userCard}>
                  <div style={{display:'flex', justifyContent:'space-between',
                               alignItems:'flex-start', marginBottom:'10px'}}>
                    <div>
                      <p style={{fontWeight:'600', color:'#1e3a5f',
                                 margin:'0 0 2px', fontSize:'15px'}}>
                        {u.name || '—'}
                      </p>
                      <p style={{color:'#64748b', fontSize:'12px',
                                 margin:0, wordBreak:'break-all'}}>
                        {u.email}
                      </p>
                    </div>
                    <span style={{
                      ...S.badge,
                      background: u.registered ? '#639922' : '#ba7517',
                      flexShrink:0, marginLeft:'8px',
                    }}>
                      {u.registered ? 'Active' : 'Pending'}
                    </span>
                  </div>

                  {/* Module badges */}
                  <div style={{display:'flex', flexWrap:'wrap', gap:'6px',
                               marginBottom:'12px'}}>
                    {u.role === 'ADMIN'
                      ? <span style={{...S.badge, background:'#4f46e5'}}>Admin</span>
                      : (u.userModules || 'PURCHASE_SALES').split(',').map(m => (
                          <span key={m} style={{...S.badge, background:getColor(m)}}>
                            {getLabel(m)}
                          </span>
                        ))
                    }
                  </div>

                  {u.role !== 'ADMIN' && (
                    <div style={{display:'flex', gap:'8px'}}>
                      <button style={{...S.editBtn, flex:1}}
                        onClick={() => startEdit(u)}>
                        Edit Modules
                      </button>
                      <button style={{...S.delBtn, flex:1}}
                        onClick={() => deleteUser(u.id)}>
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
          // Desktop: table
          : (
            <div style={{overflowX:'auto'}}>
              <table style={{...S.table, minWidth:'600px'}}>
                <thead>
                  <tr style={S.thead}>
                    {['Name','Email','Module(s)','Status','Actions'].map(h => (
                      <th key={h} style={S.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(users) && users.map(u => (
                    <tr key={u.id} style={S.tr}>
                      <td style={S.td}>{u.name || '—'}</td>
                      <td style={S.td}>{u.email}</td>
                      <td style={S.td}>
                        {u.role === 'ADMIN'
                          ? <span style={{...S.badge,background:'#4f46e5'}}>Admin</span>
                          : <div style={{display:'flex',gap:'4px',flexWrap:'wrap'}}>
                              {(u.userModules||'PURCHASE_SALES').split(',').map(m => (
                                <span key={m} style={{...S.badge,background:getColor(m)}}>
                                  {getLabel(m)}
                                </span>
                              ))}
                            </div>
                        }
                      </td>
                      <td style={S.td}>
                        <span style={{...S.badge,
                          background: u.registered ? '#639922' : '#ba7517'}}>
                          {u.registered ? 'Registered' : 'Pending'}
                        </span>
                      </td>
                      <td style={S.td}>
                        {u.role !== 'ADMIN' && (
                          <div style={{display:'flex',gap:'6px'}}>
                            <button style={S.editBtn}
                              onClick={() => startEdit(u)}>Edit</button>
                            <button style={S.delBtn}
                              onClick={() => deleteUser(u.id)}>Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </div>
  );
};

const S = {
  heading:   { color:'#1e3a5f', marginBottom:'20px', fontSize:'22px' },
  card:      { background:'#fff', borderRadius:'10px', padding:'20px',
               boxShadow:'0 2px 8px rgba(0,0,0,0.06)', marginBottom:'16px' },
  sub:       { color:'#334155', marginBottom:'16px', fontSize:'16px' },
  lbl:       { display:'block', color:'#64748b', fontSize:'13px',
               fontWeight:'600', marginBottom:'6px' },
  input:     { width:'100%', padding:'10px', borderRadius:'8px',
               border:'1px solid #e2e8f0', fontSize:'14px',
               boxSizing:'border-box', marginBottom:'4px' },
  primaryBtn:{ padding:'10px 20px', background:'#4f46e5', color:'#fff',
               border:'none', borderRadius:'8px', cursor:'pointer',
               fontSize:'14px', fontWeight:'600', width:'100%' },
  cancelBtn: { padding:'10px 20px', background:'#f1f5f9', color:'#334155',
               border:'1px solid #e2e8f0', borderRadius:'8px',
               cursor:'pointer', fontSize:'14px', flex:1 },
  table:     { width:'100%', borderCollapse:'collapse' },
  thead:     { background:'#f8fafc' },
  th:        { padding:'10px 12px', textAlign:'left', fontSize:'13px',
               color:'#64748b', borderBottom:'1px solid #e2e8f0' },
  tr:        { borderBottom:'1px solid #f1f5f9' },
  td:        { padding:'10px 12px', fontSize:'13px', color:'#334155' },
  badge:     { color:'#fff', padding:'3px 10px', borderRadius:'10px',
               fontSize:'11px', fontWeight:'600', display:'inline-block' },
  userCard:  { background:'#f8fafc', borderRadius:'10px', padding:'14px',
               border:'1px solid #e2e8f0' },
  editBtn:   { background:'#eef2ff', color:'#4f46e5', border:'none',
               padding:'7px 12px', borderRadius:'6px', cursor:'pointer',
               fontSize:'13px', fontWeight:'600' },
  delBtn:    { background:'#fee2e2', color:'#b91c1c', border:'none',
               padding:'7px 12px', borderRadius:'6px', cursor:'pointer',
               fontSize:'13px' },
  overlay:   { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)',
               zIndex:1000, display:'flex', alignItems:'center',
               justifyContent:'center', padding:'16px' },
  modal:     { background:'#fff', borderRadius:'14px', padding:'24px',
               maxHeight:'90vh', overflowY:'auto' },
  modalTitle:{ color:'#1e3a5f', marginBottom:'6px', fontSize:'17px' },
  err:       { color:'#e24b4a', fontSize:'13px', marginBottom:'12px',
               padding:'10px', background:'#fff5f5', borderRadius:'8px' },
  ok:        { color:'#0f6e56', fontSize:'13px', marginBottom:'12px',
               padding:'10px', background:'#f0fdf4', borderRadius:'8px' },
};

export default UserManagement;