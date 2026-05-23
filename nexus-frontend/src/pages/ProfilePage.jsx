import { useEffect, useState } from 'react';
import api from '../lib/api.js';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ headline: '', bio: '', location: '', linkedinUrl: '', websiteUrl: '', industries: '' });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/api/profiles/me').then(({ data }) => {
      setProfile(data.profile);
      setForm({
        headline: data.profile.headline || '',
        bio: data.profile.bio || '',
        location: data.profile.location || '',
        linkedinUrl: data.profile.linkedinUrl || '',
        websiteUrl: data.profile.websiteUrl || '',
        industries: (data.profile.industries || []).join(', '),
      });
    });
  }, []);

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...form,
        industries: form.industries.split(',').map((s) => s.trim()).filter(Boolean),
      };
      const { data } = await api.put('/api/profiles/me', payload);
      setProfile(data.profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setBusy(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-2xl">
      <h1>Your profile</h1>
      <p className="text-slate-500 mt-1 mb-6">Tell other Nexus members about yourself.</p>
      <form onSubmit={save} className="card p-6 space-y-4">
        <div>
          <label className="label">Headline</label>
          <input className="input" placeholder="e.g. Founder & CEO at Acme" value={form.headline} onChange={setField('headline')} />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input min-h-[120px]" value={form.bio} onChange={setField('bio')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Location</label>
            <input className="input" value={form.location} onChange={setField('location')} />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input className="input" value={form.linkedinUrl} onChange={setField('linkedinUrl')} />
          </div>
        </div>
        <div>
          <label className="label">Website</label>
          <input className="input" value={form.websiteUrl} onChange={setField('websiteUrl')} />
        </div>
        <div>
          <label className="label">Industries (comma separated)</label>
          <input className="input" placeholder="fintech, healthtech, climate" value={form.industries} onChange={setField('industries')} />
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
          {saved && <span className="text-sm text-green-600">Saved.</span>}
        </div>
      </form>
    </div>
  );
}
