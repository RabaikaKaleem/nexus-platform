import { Link } from 'react-router-dom';
import { Sparkles, Shield, Clock, ArrowLeft } from 'lucide-react';

export default function AuthLayout({ children, eyebrow, title, subtitle }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ink-50">
      {/* Left — artwork side */}
      <aside className="relative hidden lg:flex flex-col p-12 overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 bg-mesh opacity-30" />
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-brand-500 rounded-full blur-3xl opacity-40" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-accent-500 rounded-full blur-3xl opacity-40" />

        <Link to="/" className="relative flex items-center gap-2 w-fit">
          <div className="w-9 h-9 rounded-xl bg-gradient-brand grid place-items-center text-white font-bold">N</div>
          <span className="font-display font-bold text-xl">Nexus</span>
        </Link>

        <div className="relative flex-1 grid place-items-center">
          <div className="max-w-md">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur border border-white/20 mb-6">
              <Sparkles size={14} className="text-accent-300" />
              <span className="text-sm font-medium">For founders & investors</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight">
              Close your{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-br from-brand-300 to-accent-300">
                next deal
              </span>{' '}
              in one tab.
            </h1>
            <p className="mt-5 text-lg text-ink-300">
              Meetings, video, documents, signatures, payments — all in one place.
            </p>

            <div className="mt-10 space-y-4">
              <Feature icon={Clock} text="Live in under 60 seconds" />
              <Feature icon={Shield} text="Bank-grade security & 2FA" />
              <Feature icon={Sparkles} text="Free forever for early-stage founders" />
            </div>
          </div>
        </div>

        <p className="relative text-sm text-ink-400">© {new Date().getFullYear()} Nexus — built for closers.</p>
      </aside>

      {/* Right — form side */}
      <main className="flex flex-col p-6 md:p-12">
        <div className="lg:hidden mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-ink-700 hover:text-ink-900">
            <ArrowLeft size={16} /> Back to home
          </Link>
        </div>

        <div className="flex-1 grid place-items-center">
          <div className="w-full max-w-md">
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-9 h-9 rounded-xl bg-gradient-brand grid place-items-center text-white font-bold">N</div>
              <span className="font-display font-bold text-xl">Nexus</span>
            </div>
            {eyebrow && (
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                {eyebrow}
              </span>
            )}
            <h2 className="text-3xl md:text-4xl font-display font-bold mt-2">{title}</h2>
            {subtitle && <p className="mt-3 text-ink-600">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Feature({ icon: Icon, text }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur grid place-items-center text-accent-300">
        <Icon size={16} />
      </div>
      <span className="text-ink-200">{text}</span>
    </div>
  );
}
