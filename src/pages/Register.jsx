import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import api, { errorMessage } from '../api';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';

const MIN_PASSWORD = 8;

function validate({ name, email, password, confirm }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email';
  if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters`;
  if (password !== confirm) errors.confirm = 'Passwords do not match';
  return errors;
}

export default function Register() {
  const { token, login } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  if (token) return <Navigate to={state?.from ?? '/'} replace />;

  const submit = async e => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      const { name, email, password } = form;
      const { data } = await api.post('/api/auth/register', { name, email, password });
      login(data.token);
    } catch (err) {
      setErrors({ form: errorMessage(err, 'Could not register. Please try again.') });
      setSending(false);
    }
  };

  const field = (name, label, props) => (
    <Field label={label} name={name} error={errors[name]} value={form[name]}
           onChange={e => setForm({ ...form, [name]: e.target.value })} {...props} />
  );

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Create an account</h1>
      {field('name', 'Full name', { autoComplete: 'name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      {field('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
      {field('confirm', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}
      <button className="btn w-full" disabled={sending}>{sending ? 'Creating account…' : 'Register'}</button>
      {errors.form && <p role="alert" className="error">{errors.form}</p>}
      <p>Already have an account? <Link to="/login" state={state} className="link">Log in</Link></p>
    </form>
  );
}
