import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import { useWindowSize } from '../hooks/useWindowSize';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isMobile } = useWindowSize();

  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

      <div style={{ display:'flex', flex:1, position:'relative' }}>

        {/* Dark overlay — mobile only */}
        {isMobile && sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)} style={{
            position:'fixed', inset:0,
            background:'rgba(0,0,0,0.5)',
            zIndex:200,
          }}/>
        )}

        {/* Sidebar */}
        <div style={{
          position:   isMobile ? 'fixed' : 'relative',
          top:        isMobile ? '56px'  : 0,
          left:       0,
          bottom:     0,
          zIndex:     isMobile ? 300 : 'auto',
          transform:  isMobile
            ? (sidebarOpen ? 'translateX(0)' : 'translateX(-100%)')
            : 'none',
          transition: 'transform 0.25s ease',
          flexShrink: 0,
        }}>
          <Sidebar onNavigate={() => setSidebarOpen(false)} />
        </div>

        {/* Main content */}
        <main style={{
          flex:      1,
          padding:   isMobile ? '14px' : '28px',
          background:'#f8fafc',
          overflowY: 'auto',
          minWidth:  0,
          width:     '100%',
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;