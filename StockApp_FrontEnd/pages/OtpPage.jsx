import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const OtpPage = () => {
  const [otp, setOtp]       = useState('');
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();
  const email = location.state?.email;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await API.post('/auth/verify-otp', { email, otp });
      const userData = res.data.user;

      // ── Save full user including userType ──────────────────────────
      login(res.data.token, userData);

      console.log('Logged in user:', userData); // check in browser console

      const role     = userData.role;
      const userType = userData.userType;

      // Redirect based on role and userType
      if (role === 'ADMIN') {
        navigate('/admin');
      } else if (userType === 'WAREHOUSE') {
        navigate('/warehouse');
      } else if (userType === 'INCOMING') {
        navigate('/incoming');
      } else {
        navigate('/purchase'); // default PURCHASE_SALES
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP.');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>OTP Verification</h2>
        <p style={styles.sub}>
          Code sent to <strong>{email}</strong>
        </p>
        <form onSubmit={handleSubmit}>
          <input style={styles.input}
            type="text" placeholder="Enter 6-digit OTP"
            maxLength={6} value={otp}
            onChange={e => setOtp(e.target.value)} required/>
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.btn} disabled={loading}>
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
        <button style={styles.back} onClick={() => navigate('/login')}>
          Back to Login
        </button>
      </div>
    </div>
  );
};

const styles = {
  page:  { display:'flex', justifyContent:'center', alignItems:'center',
           minHeight:'100vh', background:'#f1f5f9' },
  card:  { background:'#fff', padding:'40px', borderRadius:'12px',
           boxShadow:'0 4px 24px rgba(0,0,0,0.08)', width:'360px' },
  title: { textAlign:'center', color:'#1e3a5f', fontSize:'24px',
           fontWeight:'700', marginBottom:'4px' },
  sub:   { textAlign:'center', color:'#64748b', fontSize:'14px',
           marginBottom:'24px' },
  input: { width:'100%', padding:'14px', borderRadius:'8px',
           border:'1px solid #e2e8f0', fontSize:'22px',
           textAlign:'center', letterSpacing:'10px',
           marginBottom:'12px', boxSizing:'border-box' },
  btn:   { width:'100%', padding:'12px', background:'#4f46e5',
           color:'#fff', border:'none', borderRadius:'8px',
           fontSize:'15px', fontWeight:'600', cursor:'pointer' },
  back:  { width:'100%', padding:'10px', background:'transparent',
           border:'1px solid #e2e8f0', borderRadius:'8px',
           cursor:'pointer', marginTop:'10px', fontSize:'14px',
           color:'#64748b' },
  error: { color:'#e24b4a', fontSize:'13px', marginBottom:'8px' },
};

export default OtpPage;