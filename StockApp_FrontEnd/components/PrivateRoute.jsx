import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={styles.loading}>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const styles = {
  loading: { display:'flex', justifyContent:'center',
             alignItems:'center', height:'100vh', fontSize:'18px' }
};

export default PrivateRoute;