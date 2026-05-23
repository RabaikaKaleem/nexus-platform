import { Link } from 'react-router-dom';
import {
  ArrowRight, Calendar, Video, FileSignature, CreditCard,
  ShieldCheck, Sparkles, Zap, Users, Star,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ink-50 text-ink-900 overflow-hidden">
      <Nav />
      <Hero />
      <Trusted />
      <Features />
      <HowItWorks />
      <BigCTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-ink-50/80 border-b border-ink-100">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-brand grid place-items-center text-white font-bold shadow-pop">N</div>
          <span className="font-display font-bold text-xl">Nexus</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-700">
          <a href="#features" className="hover:text-ink-900">Features</a>
          <a href="#how" className="hover:text-ink-900">How it works</a>
          <a href="#" className="hover:text-ink-900">Pricing</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-semibold text-ink-700 hover:text-ink-900 px-3">Log in</Link>
          <Link to="/register" className="btn-primary">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative">
      <div className="absolute inset-0 bg-mesh opacity-60 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-ink-100 shadow-soft mb-8 animate-fade-in">
            <Sparkles size={14} className="text-accent-500" />
            <span className="text-sm font-medium text-ink-700">
              Where great ideas meet the right money.
            </span>
          </div>
          <h1 className="text-display-md md:text-display-lg animate-slide-up">
            Connect founders & investors.{' '}
            <span className="gradient-text">All in one place.</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-ink-600 max-w-2xl mx-auto animate-slide-up">
            Schedule pitch meetings, hop on video calls, sign term sheets, and close deals —
            without juggling six different tools.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
            <Link to="/register" className="btn-primary text-base px-7 py-4">
              Start free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-7 py-4">
              I already have an account
            </Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-ink-500">
            <div className="flex -space-x-2">
              {['bg-brand-300', 'bg-accent-300', 'bg-brand-400', 'bg-accent-400'].map((c, i) => (
                <div key={i} className={`w-7 h-7 rounded-full border-2 border-white ${c}`} />
              ))}
            </div>
            <span>Join 1,200+ founders and investors</span>
          </div>
        </div>

        {/* Mock product preview */}
        <div className="mt-20 relative max-w-5xl mx-auto">
          <div className="absolute -top-8 -left-8 w-32 h-32 bg-accent-200 rounded-full blur-3xl opacity-60" />
          <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-brand-200 rounded-full blur-3xl opacity-60" />
          <div className="relative bg-white rounded-4xl border-2 border-ink-100 shadow-pop p-2 animate-float">
            <div className="rounded-3xl bg-gradient-to-br from-ink-50 to-white p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <PreviewStat icon={Users} value="124" label="Active connections" tint="brand" />
                <PreviewStat icon={Calendar} value="8" label="Meetings this week" tint="accent" />
                <PreviewStat icon={FileSignature} value="$2.4M" label="Deals in flight" tint="brand" />
              </div>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <PreviewCard
                  icon={Video}
                  title="Video call with Maya Chen"
                  subtitle="Starts in 12 minutes • Series A pitch"
                />
                <PreviewCard
                  icon={FileSignature}
                  title="Term Sheet — Acme Robotics"
                  subtitle="Awaiting your signature"
                  cta="Sign"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewStat({ icon: Icon, value, label, tint }) {
  const tints = {
    brand: 'bg-brand-100 text-brand-700',
    accent: 'bg-accent-100 text-accent-700',
  };
  return (
    <div className="bg-white rounded-2xl p-5 border-2 border-ink-100">
      <div className={`w-10 h-10 rounded-xl grid place-items-center ${tints[tint]}`}>
        <Icon size={18} />
      </div>
      <div className="mt-4 text-3xl font-display font-bold">{value}</div>
      <div className="text-sm text-ink-500">{label}</div>
    </div>
  );
}

function PreviewCard({ icon: Icon, title, subtitle, cta }) {
  return (
    <div className="bg-white rounded-2xl p-5 border-2 border-ink-100 flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 grid place-items-center shrink-0">
        <Icon size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{title}</div>
        <div className="text-sm text-ink-500 truncate">{subtitle}</div>
      </div>
      {cta && (
        <button className="btn-primary !py-2 !px-4 text-xs">{cta}</button>
      )}
    </div>
  );
}

function Trusted() {
  return (
    <section className="py-12 border-y-2 border-ink-100 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-xs uppercase tracking-widest text-ink-400 font-semibold mb-6">
          Trusted by teams building the future
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-ink-400 font-display font-bold text-2xl">
          <span>Acme.vc</span>
          <span>Pathmatch</span>
          <span>Forge Labs</span>
          <span>Northwind</span>
          <span>Mosaic Capital</span>
          <span>Quartz</span>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: Calendar, tint: 'brand',
      title: 'Smart scheduling',
      body: 'Pick a time that works for everyone. Conflict detection built in. No more email tag.',
    },
    {
      icon: Video, tint: 'accent',
      title: 'One-click video calls',
      body: 'Browser-based HD video. No downloads, no plug-ins, no awkward "can you see my screen?"',
    },
    {
      icon: FileSignature, tint: 'brand',
      title: 'Documents & e-signatures',
      body: 'Upload term sheets, NDAs, pitch decks. Sign right in the browser. Audit trail included.',
    },
    {
      icon: CreditCard, tint: 'accent',
      title: 'Payments that just work',
      body: 'Move money the moment a deal closes. Powered by Stripe. Full transaction history.',
    },
    {
      icon: ShieldCheck, tint: 'brand',
      title: 'Enterprise-grade security',
      body: 'Encrypted passwords, two-factor authentication, role-based access. Your deal flow stays yours.',
    },
    {
      icon: Zap, tint: 'accent',
      title: 'Built for speed',
      body: 'Designed to disappear. Spend less time clicking, more time closing.',
    },
  ];
  const tints = {
    brand: 'bg-brand-100 text-brand-700',
    accent: 'bg-accent-100 text-accent-700',
  };
  return (
    <section id="features" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-600">Features</span>
          <h2 className="text-display-md mt-3">Everything a deal needs — in one tab.</h2>
          <p className="mt-4 text-lg text-ink-600">
            Six tools, one workflow. No more switching between calendar, video, doc signer, and bank.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card-hover p-7">
              <div className={`w-12 h-12 rounded-2xl grid place-items-center ${tints[f.tint]} mb-5`}>
                <f.icon size={20} />
              </div>
              <h3 className="text-xl">{f.title}</h3>
              <p className="mt-2 text-ink-600">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Sign up as a founder or investor',
      body: 'Tell us who you are and what you’re looking for. Industries, stage, ticket size — the works.',
    },
    {
      n: '02',
      title: 'Get matched & schedule a meeting',
      body: 'Browse profiles, send a meeting invite, and let Nexus handle the calendar tetris.',
    },
    {
      n: '03',
      title: 'Close the deal',
      body: 'Pitch on video, exchange documents, sign in-app, and move the money — all in one session.',
    },
  ];
  return (
    <section id="how" className="py-24 md:py-32 bg-white border-y-2 border-ink-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="text-sm font-semibold uppercase tracking-widest text-accent-600">How it works</span>
          <h2 className="text-display-md mt-3">From "hello" to "wired" in three steps.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.n} className="relative p-8 rounded-3xl border-2 border-ink-100 bg-ink-50">
              <div className="text-7xl font-display font-bold gradient-text opacity-80">{s.n}</div>
              <h3 className="text-xl mt-3">{s.title}</h3>
              <p className="mt-2 text-ink-600">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BigCTA() {
  return (
    <section className="py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="relative overflow-hidden rounded-4xl bg-ink-900 text-white p-10 md:p-16">
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-brand-500 rounded-full blur-3xl opacity-30" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-accent-500 rounded-full blur-3xl opacity-30" />
          <div className="relative">
            <div className="flex items-center gap-1 text-accent-300 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              <span className="text-sm text-ink-300 ml-2">"Closed our seed round in 3 weeks."</span>
            </div>
            <h2 className="text-display-md md:text-display-lg">
              Your next round{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-br from-brand-300 to-accent-300">
                starts here.
              </span>
            </h2>
            <p className="mt-5 text-lg text-ink-300 max-w-2xl">
              Free to start. No credit card required. Be live in under 60 seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-accent text-base px-7 py-4">
                Create your account <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn text-base px-7 py-4 bg-white/10 text-white hover:bg-white/20">
                Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t-2 border-ink-100 py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-brand grid place-items-center text-white font-bold text-sm">N</div>
          <span className="font-display font-bold">Nexus</span>
          <span className="text-ink-400 text-sm">© {new Date().getFullYear()}</span>
        </div>
        <p className="text-sm text-ink-500">Made with intent. Built for closers.</p>
      </div>
    </footer>
  );
}
