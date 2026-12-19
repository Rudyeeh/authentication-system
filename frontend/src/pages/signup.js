import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { handleError } from '../utils';
import apiBase from '../api';

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  function change(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/auth/signup${challengeId ? '' : '/code'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(challengeId ? { ...form, challengeId, code } : { email: form.email })
      });
      const result = await response.json();
      if (!response.ok) return handleError(result.message || 'Sign-up failed.');
      if (result.challengeId) setChallengeId(result.challengeId);
      else navigate('/login', { replace: true });
    } catch {
      handleError('Sign-up failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <h1>Create an account</h1>
      <form onSubmit={submit}>
        <div className="form-field">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" autoComplete="username" minLength={3} maxLength={15}
            required value={form.username} onChange={change} />
        </div>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" readOnly={Boolean(challengeId)}
            maxLength={254} required value={form.email} onChange={change} />
        </div>
        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8}
            maxLength={64} required value={form.password} onChange={change} />
        </div>
        {challengeId && (
          <div className="form-field">
            <label htmlFor="signup-code">Email verification code</label>
            <p role="status">Enter the six-digit code sent to {form.email}. It expires in 10 minutes.</p>
            <input id="signup-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
              maxLength={6} required value={code} onChange={event => setCode(event.target.value)} />
          </div>
        )}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : challengeId ? 'Verify and sign up' : 'Send verification code'}
        </button>
        {challengeId && <button className="mode-toggle" type="button" disabled={busy} onClick={() => {
          setChallengeId('');
          setCode('');
        }}>Use another code or email</button>}
      </form>
      <p className="auth-link">Already have an account? <Link to="/login">Log in</Link></p>
      <ToastContainer />
    </div>
  );
}
