import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [step, setStep]             = useState('credentials');
  const [otp, setOtp]               = useState('');
  const [resolvedEmail, setResolvedEmail] = useState('');
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const navigate = useNavigate();

  // ── Step 1: Validate credentials ─────────────────────────────────
  const handleCredentials = async (e) => {
    e.preventDefault();

    // Frontend validation before API call
    if (!identifier.trim()) {
      setError('Please enter your username or email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await API.post('/auth/login', {
        identifier: identifier.trim(),
        password,
      });

      // SUCCESS — move to OTP step, NO redirect yet
      setResolvedEmail(res.data.email);
      setStep('otp');
      setError('');

    } catch (err) {
      const status = err.response?.status;
      const data   = err.response?.data;

      if (data?.error === 'needs_registration') {
        // First time user — redirect to register
        navigate('/register', { state:{ email: data.email } });
        return;
      }

      // ── Show error, DO NOT navigate ───────────────────────────
      if (status === 401) {
        setError(data?.error || 'Invalid username or password. Please try again.');
      } else if (status === 404) {
        setError('No account found. Check your username or email.');
      } else {
        setError(data?.error || 'Something went wrong. Please try again.');
      }
      // DO NOT navigate — stay on login page
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ────────────────────────────────────────────
  const handleOtp = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await API.post('/auth/verify-otp', {
        email: resolvedEmail,
        otp,
      });

      const userData = res.data.user;
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(userData));

      const role = userData.role;
      const mods = userData.userModules || '';

      if (role === 'ADMIN') {
        window.location.href = '/admin';
      } else if (mods.includes('WAREHOUSE')) {
        window.location.href = '/warehouse';
      } else if (mods.includes('INCOMING')) {
        window.location.href = '/incoming';
      } else {
        window.location.href = '/purchase';
      }

    } catch (err) {
      const data = err.response?.data;
      // ── Show OTP error, DO NOT navigate ──────────────────────
      setError(data?.error || 'Invalid or expired OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ────────────────────────────────────────────────────
  const resendOtp = async () => {
    setError('');
    try {
      await API.post('/auth/request-otp', { email: resolvedEmail });
      setError('');
      // Show a non-blocking success message
      alert('A new OTP has been sent to ' + resolvedEmail);
    } catch {
      setError('Failed to resend OTP. Please try again.');
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* Logo */}
        <div style={S.logoRow}>
          <div style={S.logoIcon}>S</div>
          <span style={S.logoText}>StockApp</span>
        </div>

        {/* ── STEP 1: Credentials ── */}
        {step === 'credentials' && (
          <>
            <h2 style={S.title}>Welcome back</h2>
            <p style={S.subtitle}>Sign in to your account</p>

            {/* ── ERROR BOX — always visible when error set ── */}
            {error && (
              <div style={S.errorBox}>
                <span style={S.errorIcon}>✕</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCredentials} noValidate>
              <label style={S.lbl}>Username or Email</label>
              <input
                style={{
                  ...S.input,
                  borderColor: error ? '#fca5a5' : '#e2e8f0',
                  background:  error ? '#fff8f8' : '#fff',
                }}
                type="text"
                placeholder="Enter username or email"
                value={identifier}
                onChange={e => {
                  setIdentifier(e.target.value);
                  setError(''); // clear error as user types
                }}
                autoComplete="username"
                autoFocus
              />

              <label style={S.lbl}>Password</label>
              <input
                style={{
                  ...S.input,
                  borderColor: error ? '#fca5a5' : '#e2e8f0',
                  background:  error ? '#fff8f8' : '#fff',
                }}
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  setError(''); // clear error as user types
                }}
                autoComplete="current-password"
              />

              <button
                style={{
                  ...S.btn,
                  opacity: loading ? 0.75 : 1,
                  cursor:  loading ? 'not-allowed' : 'pointer',
                }}
                type="submit"
                disabled={loading}>
                {loading
                  ? <span style={S.loadingRow}>
                      <span style={S.spinner}/>
                      Checking...
                    </span>
                  : 'Continue →'}
              </button>
            </form>

            <p style={S.hint}>
              New user? Use the credentials sent to your email.
            </p>
          </>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 'otp' && (
          <>
            <h2 style={S.title}>Check your email</h2>
            <p style={S.subtitle}>
              A 6-digit OTP was sent to{' '}
              <strong style={{color:'#1e3a5f', wordBreak:'break-all'}}>
                {resolvedEmail}
              </strong>
            </p>

            {/* OTP error */}
            {error && (
              <div style={S.errorBox}>
                <span style={S.errorIcon}>✕</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleOtp} noValidate>
              <label style={S.lbl}>6-Digit OTP</label>
              <input
                style={{
                  ...S.input,
                  ...S.otpInput,
                  borderColor: error ? '#fca5a5' : '#e2e8f0',
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="• • • • • •"
                maxLength={6}
                value={otp}
                onChange={e => {
                  setOtp(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                autoFocus
              />

              <button
                style={{
                  ...S.btn,
                  opacity: loading ? 0.75 : 1,
                  cursor:  loading ? 'not-allowed' : 'pointer',
                }}
                type="submit"
                disabled={loading}>
                {loading
                  ? <span style={S.loadingRow}>
                      <span style={S.spinner}/>
                      Verifying...
                    </span>
                  : 'Verify OTP'}
              </button>
            </form>

            <div style={S.otpFooter}>
              <button style={S.linkBtn}
                onClick={() => {
                  setStep('credentials');
                  setOtp('');
                  setError('');
                }}>
                ← Change account
              </button>
              <button style={S.linkBtn}
                onClick={resendOtp}
                disabled={loading}>
                Resend OTP
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

// Spinner keyframe via style tag
if (!document.getElementById('stockapp-spinner-style')) {
  const style = document.createElement('style');
  style.id = 'stockapp-spinner-style';
  style.innerHTML = `
    @keyframes spin {
      0%   { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

const S = {
  page:       { display:'flex', justifyContent:'center', alignItems:'center',
                minHeight:'100vh', background:'#f1f5f9', padding:'16px' },
  card:       { background:'#fff', padding:'36px 32px', borderRadius:'14px',
                boxShadow:'0 4px 24px rgba(0,0,0,0.09)',
                width:'100%', maxWidth:'400px' },
  logoRow:    { display:'flex', alignItems:'center', gap:'10px',
                marginBottom:'28px' },
  logoIcon:   { width:'36px', height:'36px', background:'#4f46e5',
                borderRadius:'8px', display:'flex', alignItems:'center',
                justifyContent:'center', color:'#fff', fontWeight:'700',
                fontSize:'18px', flexShrink:0 },
  logoText:   { fontSize:'20px', fontWeight:'700', color:'#1e3a5f' },
  title:      { color:'#1e3a5f', fontSize:'22px', fontWeight:'700',
                margin:'0 0 4px' },
  subtitle:   { color:'#64748b', fontSize:'14px', margin:'0 0 20px',
                lineHeight:'1.5' },
  // Error box — red, visible, above form
  errorBox:   { display:'flex', alignItems:'flex-start', gap:'10px',
                background:'#fef2f2', border:'1px solid #fecaca',
                borderRadius:'8px', padding:'12px 14px',
                marginBottom:'16px' },
  errorIcon:  { width:'18px', height:'18px', background:'#ef4444',
                borderRadius:'50%', display:'flex', alignItems:'center',
                justifyContent:'center', color:'#fff', fontSize:'10px',
                fontWeight:'700', flexShrink:0, marginTop:'1px' },
  lbl:        { display:'block', color:'#64748b', fontSize:'13px',
                fontWeight:'600', marginBottom:'6px' },
  input:      { width:'100%', padding:'12px', borderRadius:'8px',
                border:'2px solid #e2e8f0', fontSize:'14px',
                marginBottom:'14px', boxSizing:'border-box',
                outline:'none', transition:'border-color 0.2s',
                fontFamily:'inherit' },
  otpInput:   { textAlign:'center', fontSize:'26px', letterSpacing:'12px',
                fontWeight:'700', color:'#4f46e5', padding:'14px' },
  btn:        { width:'100%', padding:'13px', background:'#4f46e5',
                color:'#fff', border:'none', borderRadius:'8px',
                fontSize:'15px', fontWeight:'600', marginTop:'4px',
                display:'flex', alignItems:'center',
                justifyContent:'center', gap:'8px' },
  loadingRow: { display:'flex', alignItems:'center', gap:'8px' },
  spinner:    { width:'16px', height:'16px',
                border:'2px solid rgba(255,255,255,0.4)',
                borderTop:'2px solid #fff',
                borderRadius:'50%',
                animation:'spin 0.7s linear infinite',
                display:'inline-block', flexShrink:0 },
  hint:       { textAlign:'center', color:'#94a3b8', fontSize:'12px',
                marginTop:'16px' },
  otpFooter:  { display:'flex', justifyContent:'space-between',
                marginTop:'14px' },
  linkBtn:    { background:'transparent', border:'none', color:'#4f46e5',
                fontSize:'13px', cursor:'pointer', padding:0,
                fontWeight:'600' },
};

export default LoginPage;