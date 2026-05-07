import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useWindowSize } from '../hooks/useWindowSize';

const TopBar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { isMobile }     = useWindowSize();

  return (
    <div style={{
      display:        'flex',
      justifyContent: 'space-between',
      alignItems:     'center',
      background:     '#1e3a5f',
      color:          '#fff',
      padding:        '0 16px',
      height:         '56px',
      position:       'sticky',
      top:            0,
      zIndex:         400,
      flexShrink:     0,
    }}>

      {/* Left side */}
      <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
        {/* Hamburger button */}
        <button onClick={onMenuClick} style={{
          background:    'transparent',
          border:        'none',
          cursor:        'pointer',
          padding:       '4px',
          display:       'flex',
          flexDirection: 'column',
          gap:           '5px',
        }}>
          {[0,1,2].map(i => (
            <span key={i} style={{
              display:      'block',
              width:        '22px',
              height:       '2px',
              background:   '#fff',
              borderRadius: '2px',
            }}/>
          ))}
        </button>
        <span style={{
          fontWeight:  '700',
          fontSize:    isMobile ? '16px' : '20px',
          letterSpacing:'0.5px',
        }}>
          StockApp
        </span>
      </div>

      {/* Right side */}
      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
        {!isMobile && (
          <span style={{ fontSize:'14px' }}>{user?.name}</span>
        )}
        {!isMobile && (
          <span style={{
            background:'#4f46e5', padding:'2px 10px',
            borderRadius:'12px', fontSize:'11px', fontWeight:'600',
          }}>
            {user?.role}
          </span>
        )}
        <button onClick={logout} style={{
          background:   'transparent',
          border:       '1px solid rgba(255,255,255,0.5)',
          color:        '#fff',
          padding:      isMobile ? '5px 10px' : '5px 14px',
          borderRadius: '6px',
          cursor:       'pointer',
          fontSize:     '13px',
          whiteSpace:   'nowrap',
        }}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default TopBar;