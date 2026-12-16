import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api.js';

export default function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin) {
      if (form.name.trim().length < 2) return setError('Name must be at least 2 characters');
      if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
        return setError('Password must be at least 8 characters and include a letter and a number');
      if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    }

    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name.trim(), form.email, form.password);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h2>{isLogin ? 'Login' : 'Create account'}</h2>
      {!isLogin && <input placeholder="Full name" value={form.name} onChange={set('name')} required />}
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
      <input
        type="password"
        placeholder={isLogin ? 'Password' : 'Password (min 8 chars, letter + number)'}
        value={form.password}
        onChange={set('password')}
        required
      />
      {!isLogin && (
        <input type="password" placeholder="Confirm password" value={form.confirmPassword} onChange={set('confirmPassword')} required />
      )}
      {error && <span className="error">{error}</span>}
      <button type="submit">{isLogin ? 'Login' : 'Register'}</button>
      <span className="muted">
        {isLogin ? <>No account? <Link to="/register">Register</Link></> : <>Have an account? <Link to="/login">Login</Link></>}
      </span>
    </form>
  );
}