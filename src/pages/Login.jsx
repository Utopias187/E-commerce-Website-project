import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import api, { errorMessage } from '../api';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { token, login } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  if (token) return <Navigate to={state?.from ?? '/'} replace />;

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const { data } = await api.post('/api/auth/login', form);
      login(data.token);
    } catch (err) {
      setError(err.response?.status === 401
        ? 'Wrong email or password'
        : errorMessage(err, 'Could not log in. Please try again.'));
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      <Field label="Email" name="email" type="email" autoComplete="email" required value={form.email} onChange={change} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required
             value={form.password} onChange={change} />
      <button className="btn w-full" disabled={sending}>{sending ? 'Logging in…' : 'Log in'}</button>
      {error && <p role="alert" className="error">{error}</p>}
      <p>New here? <Link to="/register" state={state} className="link">Create an account</Link></p>
    </form>
  );
}
