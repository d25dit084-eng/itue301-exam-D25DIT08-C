import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icons.jsx';
import BoxIllustration from '../components/BoxIllustration.jsx';

const FEATURES = [
  { icon: 'send', title: 'Easy Booking', text: 'Book in minutes' },
  { icon: 'pin', title: 'Live Tracking', text: 'Know where it is' },
  { icon: 'shield', title: 'Secure & Reliable', text: 'Safe delivery' },
];

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const isLogin = mode === 'login';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) return setError('Email and password are required.');
    if (!isLogin && !form.name.trim()) return setError('Please enter your name.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      if (!isLogin) {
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
    <main className="split full">
      <section className="hero">
        <Logo />
        <span className="eyebrow"><Icon name="bolt" size={14} />Smart Courier Management</span>
        <h1>Ship, Track &amp; Manage Parcels <em>with Ease</em></h1>
        <p className="lead">Book parcels, follow every step of the journey and stay in control, all in one simple place.</p>
        <div className="features">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <span className="ico"><Icon name={f.icon} size={22} /></span>
              <div><strong>{f.title}</strong><span>{f.text}</span></div>
            </div>
          ))}
        </div>
        <BoxIllustration />
      </section>

      <section className="card auth-card">
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        <p className="sub">{isLogin ? 'Log in to continue to SwiftParcel' : 'Join SwiftParcel to book and track parcels'}</p>
        <form onSubmit={submit} noValidate>
          {!isLogin && (
            <>
              <label className="field"><span className="lbl">Full name</span>
                <span className="input-wrap"><Icon name="user" size={18} /><input name="name" value={form.name} onChange={set} autoComplete="name" placeholder="Your name" /></span>
              </label>
              <label className="field"><span className="lbl">Phone</span>
                <span className="input-wrap"><Icon name="phone" size={18} /><input name="phone" value={form.phone} onChange={set} inputMode="tel" autoComplete="tel" placeholder="10-digit number" /></span>
              </label>
            </>
          )}
          <label className="field"><span className="lbl">Email</span>
            <span className="input-wrap"><Icon name="mail" size={18} /><input name="email" type="email" value={form.email} onChange={set} autoComplete="email" placeholder="you@example.com" /></span>
          </label>
          <label className="field"><span className="lbl">Password</span>
            <span className="input-wrap">
              <Icon name="lock" size={18} />
              <input name="password" type={show ? 'text' : 'password'} value={form.password} onChange={set} autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="Enter your password" />
              <button type="button" className="toggle" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
              </button>
            </span>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Please wait…' : isLogin ? 'Log in' : 'Register & log in'}
          </button>
        </form>
        <div className="divider">{isLogin ? 'New to SwiftParcel?' : 'Already registered?'}</div>
        <button className="btn btn-outline btn-block" type="button" onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }}>
          {isLogin ? 'Create an account' : 'Log in instead'}
        </button>
        <p className="secure"><Icon name="lock" size={14} />Your data is safe and secure with us</p>
      </section>
    </main>
  );
}
