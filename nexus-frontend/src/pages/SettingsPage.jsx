import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import api from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [busy, setBusy] = useState(false);

  const toggle2FA = async () => {
    setBusy(true);
    try {
      await api.post('/api/auth/2fa/toggle');
      await refreshUser();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1>Security & settings</h1>
        <p className="text-slate-500 mt-1">Manage how you sign in.</p>
      </div>

      <div className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-brand-600 mt-1" size={22} />
            <div>
              <h2 className="text-base">Two-factor authentication</h2>
              <p className="text-sm text-slate-500 mt-1">
                Receive a 6-digit code by email when you sign in. Recommended.
              </p>
              <div className="text-xs text-slate-500 mt-2">
                Currently: <span className={user?.twoFactorEnabled ? 'text-green-700' : 'text-slate-700'}>
                  {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
          <button onClick={toggle2FA} disabled={busy} className={user?.twoFactorEnabled ? 'btn-secondary' : 'btn-primary'}>
            {busy ? '…' : user?.twoFactorEnabled ? 'Disable' : 'Enable'}
          </button>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-base">Account</h2>
        <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div><dt className="text-slate-500">Name</dt><dd className="font-medium">{user?.fullName}</dd></div>
          <div><dt className="text-slate-500">Email</dt><dd className="font-medium">{user?.email}</dd></div>
          <div><dt className="text-slate-500">Role</dt><dd className="font-medium capitalize">{user?.role}</dd></div>
          <div><dt className="text-slate-500">Verified</dt><dd className="font-medium">{user?.isVerified ? 'Yes' : 'No'}</dd></div>
        </dl>
      </div>
    </div>
  );
}
