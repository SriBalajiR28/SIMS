import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../api/axios';

const RegisterPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';
  const [form, setForm] = useState({ name:'', username:'', password:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      await API.post('/auth/register', { email, ...form });
      setSuccess('Registration complete! You can now log in.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Complete Registration</h2>
        <p style={styles.sub}>Account email: <strong>{email}</strong></p>
        <form onSubmit={handleSubmit}>
          {['name','username','password'].map(field => (
            <input key={field} style={styles.input}
              type={field === 'password' ? 'password' : 'text'}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              value={form[field]}
              onChange={e => setForm({...form, [field]: e.target.value})}
              required={field !== 'password'}
            />
          ))}
          {error   && <p style={styles.error}>{error}</p>}
          {success && <p style={styles.success}>{success}</p>}
          <button style={styles.btn}>Register</button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  page:    { display:'flex', justifyContent:'center', alignItems:'center',
             minHeight:'100vh', background:'#f1f5f9' },
  card:    { background:'#fff', padding:'40px', borderRadius:'12px',
             boxShadow:'0 4px 24px rgba(0,0,0,0.08)', width:'360px' },
  title:   { textAlign:'center', color:'#1e3a5f', fontSize:'22px',
             fontWeight:'700', marginBottom:'4px' },
  sub:     { textAlign:'center', color:'#64748b', fontSize:'13px',
             marginBottom:'20px' },
  input:   { width:'100%', padding:'12px', borderRadius:'8px',
             border:'1px solid #e2e8f0', fontSize:'14px',
             marginBottom:'10px', boxSizing:'border-box' },
  btn:     { width:'100%', padding:'12px', background:'#4f46e5',
             color:'#fff', border:'none', borderRadius:'8px',
             fontSize:'15px', fontWeight:'600', cursor:'pointer' },
  error:   { color:'#e24b4a', fontSize:'13px', marginBottom:'8px' },
  success: { color:'#0f6e56', fontSize:'13px', marginBottom:'8px' },
};

export default RegisterPage;