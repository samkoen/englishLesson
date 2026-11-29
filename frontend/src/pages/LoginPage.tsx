import { useState, type FormEvent } from 'react';
import { api } from '../api/api';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { En } from '../components/En';
import { errorMessage, he } from '../i18n/he';

type Mode = 'login' | 'register';

export function LoginPage() {
  const { signIn } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = isRegister
        ? await api.register(username, password, displayName)
        : await api.login(username, password);
      signIn(response);
    } catch (caught) {
      setError(errorMessage(caught instanceof ApiError ? caught.code : 'UNKNOWN'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="hero-letters" aria-hidden="true">
          <En>Aa Bb Cc</En>
        </div>
        <h1>{he.appName}</h1>
        <p>{he.auth.tagline}</p>
      </section>
      <form className="card auth-card" onSubmit={submit}>
        <h2>{isRegister ? he.auth.registerTitle : he.auth.loginTitle}</h2>
        {isRegister && (
          <label>
            {he.auth.displayName}
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required maxLength={30} />
          </label>
        )}
        <label>
          {he.auth.username}
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            autoCapitalize="off"
          />
          {isRegister && <small>{he.auth.usernameHint}</small>}
        </label>
        <label>
          {he.auth.password}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && <small>{he.auth.passwordHint}</small>}
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {isRegister ? he.auth.register : he.auth.login}
        </button>
        <button
          type="button"
          className="btn btn-link"
          onClick={() => {
            setMode(isRegister ? 'login' : 'register');
            setError(null);
          }}
        >
          {isRegister ? he.auth.toLogin : he.auth.toRegister}
        </button>
      </form>
    </main>
  );
}
