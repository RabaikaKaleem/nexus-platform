import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, FileText, CreditCard, ArrowRight, Sparkles,
  TrendingUp, Users, Plus, Zap,
} from 'lucide-react';
import api from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [docs, setDocs] = useState([]);
  const [tx, setTx] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/api/meetings').then((r) => setMeetings(r.data.meetings)).catch(() => {}),
      api.get('/api/documents').then((r) => setDocs(r.data.documents)).catch(() => {}),
      api.get('/api/payments/history?limit=5').then((r) => setTx(r.data.transactions)).catch(() => {}),
    ]);
  }, []);

  const upcomingMeetings = meetings.filter((m) => new Date(m.endsAt) > new Date());
  const pendingDocs = docs.filter((d) => d.status === 'pending-signature' || d.status === 'draft');
  const completedTx = tx.filter((t) => t.status === 'completed');
  const totalMovedCents = completedTx.reduce((s, t) => s + (t.amountCents || 0), 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero strip */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 text-white p-8 md:p-10">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-500 rounded-full blur-3xl opacity-30" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-accent-500 rounded-full blur-3xl opacity-30" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 mb-4">
              <Sparkles size={14} className="text-accent-300" />
              <span className="text-xs font-medium">
                {user?.role === 'investor' ? 'Investor dashboard' : 'Founder dashboard'}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold">
              {greeting}, {user?.fullName?.split(' ')[0]}.
            </h1>
            <p className="mt-2 text-ink-300 max-w-xl">
              {upcomingMeetings.length > 0
                ? `You've got ${upcomingMeetings.length} upcoming meeting${upcomingMeetings.length === 1 ? '' : 's'} on the calendar.`
                : 'No meetings scheduled. Why not book one?'}
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/meetings" className="btn-accent">
              <Plus size={16} /> New meeting
            </Link>
            <Link to="/documents" className="btn bg-white/10 text-white hover:bg-white/20 border border-white/20">
              Upload doc
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Calendar}
          label="Upcoming meetings"
          value={upcomingMeetings.length}
          tint="brand"
          link="/meetings"
        />
        <StatCard
          icon={FileText}
          label="Pending documents"
          value={pendingDocs.length}
          tint="accent"
          link="/documents"
        />
        <StatCard
          icon={CreditCard}
          label="Completed transactions"
          value={completedTx.length}
          tint="brand"
          link="/payments"
        />
        <StatCard
          icon={TrendingUp}
          label="Total value moved"
          value={`$${(totalMovedCents / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          tint="accent"
          link="/payments"
        />
      </div>

      {/* Activity grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ListCard
            title="Upcoming meetings"
            icon={Calendar}
            link="/meetings"
            empty="Nothing scheduled — book your first pitch."
            items={upcomingMeetings.slice(0, 4).map((m) => ({
              key: m._id,
              title: m.title,
              sub: new Date(m.startsAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }),
              badge: m.status,
              right: <Link to={`/meetings/${m._id}/room`} className="btn-primary !py-2 !px-4 text-xs">Join</Link>,
            }))}
          />
          <ListCard
            title="Document chamber"
            icon={FileText}
            link="/documents"
            empty="No documents yet — upload a pitch deck or term sheet."
            items={docs.slice(0, 4).map((d) => ({
              key: d._id,
              title: d.name,
              sub: `Uploaded ${new Date(d.createdAt).toLocaleDateString()}`,
              badge: d.status,
            }))}
          />
        </div>

        <div className="space-y-6">
          {/* Quick tips */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-accent-100 text-accent-700 grid place-items-center">
                <Zap size={16} />
              </div>
              <h3>Quick actions</h3>
            </div>
            <div className="space-y-2">
              <ActionRow to="/meetings" icon={Calendar} label="Schedule a meeting" />
              <ActionRow to="/documents" icon={FileText} label="Upload a document" />
              <ActionRow to="/payments" icon={CreditCard} label="Send a payment" />
              <ActionRow to="/profile" icon={Users} label="Edit your profile" />
            </div>
          </div>

          {/* Recent payments */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 grid place-items-center">
                  <CreditCard size={16} />
                </div>
                <h3>Recent payments</h3>
              </div>
              <Link to="/payments" className="text-sm text-brand-600 font-semibold inline-flex items-center gap-1">
                View <ArrowRight size={14} />
              </Link>
            </div>
            {tx.length === 0 ? (
              <p className="text-sm text-ink-500">No transactions yet.</p>
            ) : (
              <div className="space-y-2">
                {tx.slice(0, 4).map((t) => (
                  <div key={t._id} className="flex items-center justify-between text-sm py-2">
                    <div>
                      <div className="font-medium capitalize">{t.kind}</div>
                      <div className="text-xs text-ink-500">{new Date(t.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">${(t.amountCents / 100).toFixed(2)}</div>
                      <div className="text-xs"><StatusPill status={t.status} /></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tint, link }) {
  const tints = {
    brand: 'from-brand-500 to-brand-700',
    accent: 'from-accent-400 to-accent-600',
  };
  return (
    <Link to={link} className="card-hover p-6 block group">
      <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${tints[tint]} text-white grid place-items-center mb-4 shadow-pop`}>
        <Icon size={18} />
      </div>
      <div className="text-3xl font-display font-bold">{value}</div>
      <div className="text-sm text-ink-500 mt-1">{label}</div>
      <div className="mt-3 text-xs font-semibold text-brand-600 inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
        View all <ArrowRight size={12} />
      </div>
    </Link>
  );
}

function ListCard({ title, icon: Icon, link, items, empty }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 grid place-items-center">
            <Icon size={16} />
          </div>
          <h3>{title}</h3>
        </div>
        <Link to={link} className="text-sm text-brand-600 font-semibold inline-flex items-center gap-1">
          View all <ArrowRight size={14} />
        </Link>
      </div>
      {items.length === 0 ? (
        <EmptyHint text={empty} />
      ) : (
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.key} className="flex items-center justify-between gap-4 rounded-2xl p-3 hover:bg-ink-50 transition">
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{it.title}</div>
                <div className="text-xs text-ink-500 truncate">{it.sub}</div>
              </div>
              {it.badge && <StatusPill status={it.badge} />}
              {it.right}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ActionRow({ to, icon: Icon, label }) {
  return (
    <Link to={to} className="flex items-center justify-between rounded-2xl p-3 hover:bg-ink-50 group transition">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-ink-100 text-ink-600 grid place-items-center group-hover:bg-brand-100 group-hover:text-brand-700 transition">
          <Icon size={14} />
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <ArrowRight size={14} className="text-ink-300 group-hover:text-brand-600 group-hover:translate-x-1 transition" />
    </Link>
  );
}

function EmptyHint({ text }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-ink-200 px-4 py-8 text-center">
      <p className="text-sm text-ink-500">{text}</p>
    </div>
  );
}

function StatusPill({ status }) {
  const cls = {
    'pending': 'bg-amber-100 text-amber-800',
    'accepted': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-700',
    'cancelled': 'bg-ink-100 text-ink-600',
    'completed': 'bg-green-100 text-green-800',
    'failed': 'bg-red-100 text-red-700',
    'refunded': 'bg-ink-100 text-ink-600',
    'draft': 'bg-ink-100 text-ink-700',
    'pending-signature': 'bg-amber-100 text-amber-800',
    'signed': 'bg-green-100 text-green-800',
    'archived': 'bg-ink-100 text-ink-500',
  }[status] || 'bg-ink-100 text-ink-700';
  return <span className={`badge ${cls} capitalize whitespace-nowrap`}>{String(status).replace('-', ' ')}</span>;
}
