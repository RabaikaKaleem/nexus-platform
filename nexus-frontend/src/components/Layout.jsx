import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import {
  LayoutDashboard, Calendar, FileText, CreditCard, User, Settings, LogOut, Sparkles,
} from 'lucide-react';

const items = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/meetings',  icon: Calendar,        label: 'Meetings' },
  { to: '/documents', icon: FileText,        label: 'Documents' },
  { to: '/payments',  icon: CreditCard,      label: 'Payments' },
  { to: '/profile',   icon: User,            label: 'Profile' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-ink-50">
      <aside className="w-64 bg-white border-r-2 border-ink-100 flex flex-col sticky top-0 h-screen">
        <Link to="/dashboard" className="px-6 py-6 border-b-2 border-ink-100">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-brand grid place-items-center text-white font-bold shadow-pop">N</div>
            <span className="font-display font-bold text-xl">Nexus</span>
          </div>
        </Link>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-ink-900 text-white shadow-pop'
                    : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t-2 border-ink-100">
          <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-accent-50 border-2 border-brand-100 p-4 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-accent-600" />
              <span className="text-xs font-bold text-ink-800 uppercase tracking-wide">Pro tip</span>
            </div>
            <p className="text-xs text-ink-700">
              Enable 2FA in Settings to protect your deal flow.
            </p>
          </div>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-brand grid place-items-center text-white font-bold text-sm">
              {user?.fullName?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{user?.fullName}</div>
              <div className="text-xs text-ink-500 capitalize">{user?.role}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-2 w-full flex items-center gap-2 px-3 py-2.5 rounded-2xl text-sm font-semibold text-ink-600 hover:bg-ink-100 transition"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-8 py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
