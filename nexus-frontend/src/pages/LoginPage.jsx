import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await login(email, password);
      if (res.twoFactorRequired) navigate('/2fa', { state: { userId: res.userId } });
      else navigate('/dashboard');
    } catch (e) {
      setErr(e.response?.data?.error || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to Nexus"
      subtitle="Pick up right where you left off."
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        {err && (
          <div className="rounded-xl border-2 border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">
            {err}
          </div>
        )}
        <button className="btn-primary w-full text-base py-4" disabled={busy}>
          {busy ? 'Signing in…' : <>Sign in <ArrowRight size={16} /></>}
        </button>
        <div className="text-sm text-ink-600 text-center">
          New here?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
