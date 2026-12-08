import { useState } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const auth = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  function check() {
    const found = {};
    if (isRegister && form.name.trim().length < 2) found.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = 'Enter a valid email address';
    if (!form.password) found.password = 'Password is required';
    else if (isRegister && (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))) {
      found.password = 'Use at least 8 characters with a letter and a number';
    }
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = check();
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await (isRegister
        ? auth.register(form)
        : auth.login({ email: form.email, password: form.password }));
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <h1>{isRegister ? 'Create your account' : 'Log in'}</h1>
      <form onSubmit={handleSubmit} noValidate>
        {message && <p className="error" role="alert">{message}</p>}
        {isRegister && <Field label="Name" autoComplete="name" {...bind('name')} />}
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} {...bind('password')} />
        <button disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}</button>
      </form>
      <p className="muted">
        {isRegister
          ? <>Already registered? <Link to="/login">Log in</Link></>
          : <>New here? <Link to="/register">Create an account</Link></>}
      </p>
    </main>
  );
}
