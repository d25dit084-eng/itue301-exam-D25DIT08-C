import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) return setError('Email and password are required.');
    if (mode === 'register' && !form.name.trim()) return setError('Please enter your name.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: form });
      }
      const data = await api('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
      login(data.customer, data.token);
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.errors?.length ? err.errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page narrow">
      <div className="card">
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">Book and track your parcels with SwiftParcel.</p>
        <form onSubmit={submit} noValidate>
          {mode === 'register' && (
            <>
              <label>Name<input name="name" value={form.name} onChange={set} autoComplete="name" /></label>
              <label>Phone<input name="phone" value={form.phone} onChange={set} inputMode="tel" autoComplete="tel" /></label>
            </>
          )}
          <label>Email<input name="email" type="email" value={form.email} onChange={set} autoComplete="email" /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={set} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register & log in'}
          </button>
        </form>
        <p className="muted switch">
          {mode === 'login' ? 'New to SwiftParcel?' : 'Already registered?'}{' '}
          <button className="link" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </div>
    </main>
  );
}
