import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { ShieldCheck } from 'lucide-react';

export default function TwoFactorPage() {
  const { verify2FA } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state?.userId;
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (!userId) return <Navigate to="/login" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await verify2FA(userId, code);
      navigate('/dashboard');
    } catch (e) {
      setErr(e.response?.data?.error || 'Invalid code');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Two-factor auth"
      title="Enter your security code"
      subtitle="We sent a 6-digit code to your email. It expires in 10 minutes."
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-brand-100 text-brand-700 grid place-items-center mx-auto">
          <ShieldCheck size={28} />
        </div>
        <input
          className="input text-center text-2xl tracking-[0.5em] font-mono"
          inputMode="numeric"
          autoFocus
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          placeholder="••••••"
        />
        {err && (
          <div className="rounded-xl border-2 border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3 text-center">
            {err}
          </div>
        )}
        <button className="btn-primary w-full text-base py-4" disabled={busy || code.length !== 6}>
          {busy ? 'Verifying…' : 'Verify & continue'}
        </button>
      </form>
    </AuthLayout>
  );
}
