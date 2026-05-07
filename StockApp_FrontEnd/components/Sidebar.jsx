import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const Sidebar = ({ onNavigate }) => {
  const { user } = useAuth();
  const [alertCount, setAlertCount] = useState(0);
  const role       = user?.role;
  const modulesStr = user?.userModules || '';
  const moduleSet  = new Set(
    modulesStr.split(',').map(m => m.trim()).filter(Boolean)
  );
  const hasModule = (m) => moduleSet.has(m);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get('/stock/alerts/count');
        setAlertCount(res.data.count || 0);
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 60000);
    return () => clearInterval(interval);
  }, []);

  const link = (to, label, badge) => (
    <NavLink to={to}
      onClick={onNavigate}
      style={({ isActive }) => ({
        ...styles.link,
        background: isActive ? '#4f46e5' : 'transparent',
      })}>
      {label}
      {badge > 0 && <span style={styles.badge}>{badge}</span>}
    </NavLink>
  );

  if (!user) return null;

  return (
    <div style={styles.sidebar}>
      {role === 'ADMIN' && <>
        <p style={styles.section}>Admin</p>
        {link('/admin',             'Dashboard')}
        {link('/admin/users',       'User Management')}
        {link('/admin/permissions', 'Set Permissions')}
        {link('/admin/audit',       'Audit Log')}
        <p style={styles.section}>Stock</p>
        {link('/warehouse',        'Dashboard')}
        {link('/warehouse/stock',  'Stock List')}
        {link('/warehouse/adjust', 'Adjust Stock')}
        {link('/warehouse/alerts', 'Low Stock Alerts', alertCount)}
      </>}

      {role === 'USER' && hasModule('PURCHASE_SALES') && <>
        <p style={styles.section}>Purchase & Sales</p>
        {link('/purchase',        'Dashboard')}
        {link('/purchase/orders', 'Purchase Orders')}
        {link('/sales/orders',    'Sales Orders')}
        {link('/sales/history',   'Sales History')}
      </>}

      {role === 'USER' && hasModule('WAREHOUSE') && <>
        <p style={styles.section}>Warehouse</p>
        {link('/warehouse',        'Dashboard')}
        {link('/warehouse/stock',  'Stock List')}
        {link('/warehouse/adjust', 'Adjust Stock')}
        {link('/warehouse/alerts', 'Low Stock Alerts', alertCount)}
      </>}

      {role === 'USER' && hasModule('INCOMING') && <>
        <p style={styles.section}>Incoming</p>
        {link('/incoming',           'Dashboard')}
        {link('/incoming/shipments', 'Shipments')}
        {link('/incoming/receive',   'Receive & Inspect')}
      </>}

      {role === 'USER' && moduleSet.size === 0 && <>
        <p style={styles.section}>Purchase & Sales</p>
        {link('/purchase',        'Dashboard')}
        {link('/purchase/orders', 'Purchase Orders')}
        {link('/sales/orders',    'Sales Orders')}
        {link('/sales/history',   'Sales History')}
      </>}
    </div>
  );
};

const styles = {
  sidebar:  {
    width:          '220px',
    minHeight:      '100%',
    background:     '#0f172a',
    padding:        '12px 0',
    display:        'flex',
    flexDirection:  'column',
    overflowY:      'auto',
  },
  section:  {
    color:'#64748b', fontSize:'11px', fontWeight:'700',
    textTransform:'uppercase', padding:'12px 20px 4px',
    margin:0, letterSpacing:'0.5px',
  },
  link:     {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    color:          '#cbd5e1',
    textDecoration: 'none',
    padding:        '10px 20px',
    fontSize:       '14px',
    borderRadius:   '6px',
    margin:         '1px 8px',
    transition:     'background 0.2s',
  },
  badge:    {
    background:'#e24b4a', color:'#fff', borderRadius:'10px',
    padding:'1px 7px', fontSize:'11px', fontWeight:'700',
  },
};

export default Sidebar;