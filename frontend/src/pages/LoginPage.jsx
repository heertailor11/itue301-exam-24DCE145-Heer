import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setMsg(''); setLoading(true);
    try {
      if (isRegister) {
        const r = await fetch(`${API}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.errors?.join(', ') || d.message);
        setMsg('Registered! Please login.'); setIsRegister(false);
      } else {
        const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email, password: form.password, role }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message);
        login(d.user, d.token);
        nav(d.user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch (err) { setMsg(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      <form onSubmit={submit}>
        {isRegister && <input placeholder="Name" value={form.name} onChange={set('name')} required />}
        {!isRegister && (
          <select value={role} onChange={(e) => setRole(e.target.value)} required>
            <option value="" disabled>Select account type</option>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        )}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required />
        {isRegister && <input placeholder="Phone (10 digits)" value={form.phone} onChange={set('phone')} />}
        <button className="primary" disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Register' : 'Login'}</button>
        {msg && <p className="err">{msg}</p>}
      </form>
      <p><button onClick={() => setIsRegister(!isRegister)}>{isRegister ? 'Have an account? Login' : 'New patient? Register'}</button></p>
    </div>
  );
}
