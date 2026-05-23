import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { ArrowRight, Rocket, TrendingUp } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'entrepreneur',
  });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (e) {
      setErr(e.response?.data?.error || 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your Nexus account"
      subtitle="Free forever. No credit card required."
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label">I am a…</label>
          <div className="grid grid-cols-2 gap-3">
            <RoleCard
              active={form.role === 'entrepreneur'}
              onClick={() => setForm((f) => ({ ...f, role: 'entrepreneur' }))}
              icon={Rocket}
              title="Founder"
              subtitle="Raising capital"
            />
            <RoleCard
              active={form.role === 'investor'}
              onClick={() => setForm((f) => ({ ...f, role: 'investor' }))}
              icon={TrendingUp}
              title="Investor"
              subtitle="Deploying capital"
            />
          </div>
        </div>
        <div>
          <label className="label">Full name</label>
          <input className="input" required value={form.fullName} onChange={setField('fullName')} placeholder="Maya Chen" />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" required value={form.email} onChange={setField('email')} placeholder="maya@acme.vc" />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" required minLength={8} value={form.password} onChange={setField('password')} placeholder="At least 8 characters" />
        </div>
        {err && (
          <div className="rounded-xl border-2 border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">
            {err}
          </div>
        )}
        <button className="btn-primary w-full text-base py-4" disabled={busy}>
          {busy ? 'Creating…' : <>Create my account <ArrowRight size={16} /></>}
        </button>
        <div className="text-sm text-ink-600 text-center">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

function RoleCard({ active, onClick, icon: Icon, title, subtitle }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative text-left rounded-2xl p-4 border-2 transition-all ${
        active
          ? 'border-brand-500 bg-brand-50 shadow-pop'
          : 'border-ink-200 bg-white hover:border-ink-300'
      }`}
    >
      <div className={`w-9 h-9 rounded-xl grid place-items-center mb-2 ${
        active ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-600'
      }`}>
        <Icon size={16} />
      </div>
      <div className="font-semibold">{title}</div>
      <div className="text-xs text-ink-500">{subtitle}</div>
    </button>
  );
}
