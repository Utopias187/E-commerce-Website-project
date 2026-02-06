// client/src/pages/Login.jsx
import { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [state, setState] = useState({ loading: false, error: '' });
  const { login } = useAuth();
  const nav = useNavigate();

  const handle = async e => {
    e.preventDefault();
    setState({ loading: true, error: '' });

    try {
      const res = await api.post('/api/auth/login', form);
      login(res.data.token);
      nav('/');
    } catch (err) {
      const msg =
        err.response?.status === 401
          ? 'Invalid email or password'
          : 'Server error—try again';
      setState({ loading: false, error: msg });
    }
  };

  return (
    <form
      onSubmit={handle}
      className="max-w-xs mx-auto space-y-4 pt-10"
      noValidate
    >
      <input
        className="border p-2 w-full"
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })}
        required
      />
      <input
        className="border p-2 w-full"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })}
        required
      />
      <button
        className="bg-blue-600 text-white px-4 py-2 w-full disabled:opacity-50"
        disabled={state.loading}
      >
        {state.loading ? 'Logging in…' : 'Login'}
      </button>
      {state.error && <p className="text-red-600 text-center">{state.error}</p>}
    </form>
  );
}
