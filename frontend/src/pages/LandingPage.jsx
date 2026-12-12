import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Link2,
  Zap,
  ShieldCheck,
  BarChart3,
  Globe,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const processSteps = [
  {
    num: '1',
    title: 'PUT YOUR LINK',
    desc: 'Paste any long destination URL into the LinkFlow shortener input.',
    highlight: true,
  },
  {
    num: '2',
    title: 'CLICK SHORTENER',
    desc: 'Generate a clean, compact short code backed by Redis caching.',
  },
  {
    num: '3',
    title: 'INSTANT REDIRECT',
    desc: 'Fast 307 redirects with sub-millisecond cache lookups.',
  },
  {
    num: '4',
    title: 'MANAGE LINKS',
    desc: 'View, copy, and delete your owned links from one dashboard.',
  },
  {
    num: '5',
    title: 'BACKGROUND TASKS',
    desc: 'Run Celery analytics reports and async jobs effortlessly.',
  },
  {
    num: '6',
    title: 'REALTIME STREAM',
    desc: 'Monitor live WebSocket and SSE events directly in your workspace.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white text-[#101010] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#D6D6D6]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#383838]">
            <a href="#features" className="hover:text-[#1463FF] transition-colors">
              Features
            </a>
            <a href="#process" className="hover:text-[#1463FF] transition-colors">
              Process
            </a>
            <a href="#metrics" className="hover:text-[#1463FF] transition-colors">
              Performance
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#101010] hover:text-[#1463FF] px-3 py-2 rounded-xl border border-[#D6D6D6] hover:border-[#1463FF] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 bg-[#1463FF] hover:bg-[#1152D4] text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#F4F7FE] to-white pt-14 pb-16 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#B1CBFF] text-[#1463FF] text-xs font-semibold mb-6 shadow-xs">
            <Zap className="w-3.5 h-3.5" />
            Let&apos;s create with simply one click
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#101010] leading-[1.1] uppercase">
            All in One Link Management
            <br />
            for Your Business Needs
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#383838] max-w-2xl mx-auto">
            On a single platform, you&apos;ll find the tools you need to shorten URLs, manage
            owned links, run background analytics, and stream realtime events.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] text-white font-semibold px-6 py-3 rounded-xl transition-colors shadow-md shadow-[#1463FF]/25"
            >
              {user ? 'Open Dashboard' : 'Start Free Now'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-white hover:bg-[#F4F7FE] text-[#101010] font-semibold px-6 py-3 rounded-xl border border-[#D6D6D6] transition-colors"
            >
              Sign In
            </Link>
          </div>

          {/* Dashboard Preview Card */}
          <div className="mt-12 rounded-2xl bg-[#1D1D21] p-3 sm:p-5 shadow-2xl border border-[#383838]/40 text-left">
            <div className="flex items-center gap-2 mb-4 px-1">
              <span className="w-3 h-3 rounded-full bg-red-400/80" />
              <span className="w-3 h-3 rounded-full bg-amber-400/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
              <span className="ml-3 text-xs text-[#C2C2C2] font-mono">
                linkflow.app/dashboard
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-white rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#383838] uppercase tracking-wider">
                      URL Shortener
                    </p>
                    <h3 className="text-base font-bold text-[#101010]">Active Short Links</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#F4F7FE] text-[#1463FF] text-xs font-semibold">
                    Live API
                  </span>
                </div>
                <div className="space-y-2.5">
                  {[
                    { code: 'lf-launch', dest: 'https://linkflow.io/product/launch-2026' },
                    { code: 'docs-v1', dest: 'https://docs.linkflow.io/api/v1/reference' },
                    { code: 'promo-q4', dest: 'https://campaign.linkflow.io/q4-growth' },
                  ].map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#F4F7FE] border border-[#B1CBFF]/40"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1463FF] truncate">
                          /api/v1/urls/{item.code}
                        </p>
                        <p className="text-xs text-[#383838] truncate">{item.dest}</p>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-[#1463FF] shrink-0 ml-2" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#1463FF] text-white rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#B1CBFF] font-semibold">
                    Architecture
                  </p>
                  <h3 className="text-xl font-bold mt-1">FastAPI + Redis</h3>
                  <p className="text-sm text-[#F4F7FE]/90 mt-2">
                    JWT authentication, rate-limited URL creation, Celery workers, and WebSockets.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between text-xs font-medium">
                  <span>Status: Healthy</span>
                  <span>v1.0.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="bg-[#1D1D21] border-y border-white/10 py-3.5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold tracking-widest text-[#C2C2C2] uppercase">
          <span>SHORTLINK</span>
          <span className="text-[#1463FF]">•</span>
          <span>CUSTOM MANAGEMENT</span>
          <span className="text-[#1463FF]">•</span>
          <span>RATE LIMITED</span>
          <span className="text-[#1463FF]">•</span>
          <span>CELERY TASKS</span>
          <span className="text-[#1463FF]">•</span>
          <span>REALTIME EVENTS</span>
        </div>
      </div>

      {/* Short & Manage Section */}
      <section id="features" className="bg-[#1D1D21] text-white py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase">
              Short &amp; Manage Your Link
            </h2>
            <p className="mt-4 text-[#C2C2C2] text-sm sm:text-base leading-relaxed">
              Create short links in one click, manage your personal link library, and monitor
              background tasks and realtime streams from a unified workspace.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
              >
                Try Shortener
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white text-[#101010] rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <Logo size="sm" />
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F4F7FE] text-[#1463FF]">
                Shortlink
              </span>
            </div>
            <label className="block text-xs font-semibold text-[#383838] mb-2">
              Paste your long URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                readOnly
                value="https://example.com/very-long-marketing-campaign-url"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D6D6D6] bg-[#F4F7FE] text-sm text-[#383838]"
              />
              <Link
                to={user ? '/dashboard' : '/login'}
                className="inline-flex items-center justify-center gap-1.5 bg-[#1463FF] hover:bg-[#1152D4] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shrink-0"
              >
                Short Link
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Our Simple Process */}
      <section id="process" className="bg-[#1D1D21] text-white py-16 px-4 sm:px-8 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold uppercase">Our Simple Process</h2>
            <p className="mt-2 text-sm text-[#C2C2C2]">
              Everything you need to shorten, manage, and monitor links in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {processSteps.map((step) => (
              <div
                key={step.num}
                className={`rounded-2xl p-6 transition-transform hover:-translate-y-0.5 ${
                  step.highlight
                    ? 'bg-[#1463FF] text-white shadow-lg shadow-[#1463FF]/30'
                    : 'bg-[#26262B] text-white border border-white/10'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-4 ${
                    step.highlight
                      ? 'bg-white text-[#1463FF]'
                      : 'bg-[#1463FF] text-white'
                  }`}
                >
                  {step.num}
                </div>
                <h3 className="text-base font-bold uppercase tracking-wide">{step.title}</h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    step.highlight ? 'text-[#F4F7FE]' : 'text-[#C2C2C2]'
                  }`}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Use Our Service */}
      <section id="metrics" className="bg-white py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#101010] uppercase">
              Why Use Our Service
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#383838] leading-relaxed">
              Built on FastAPI, PostgreSQL, Redis, and Celery for reliable, low-latency link
              management and background processing.
            </p>
            <Link
              to={user ? '/dashboard' : '/register'}
              className="mt-6 inline-flex items-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl p-5 bg-[#1463FF] text-white shadow-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-extrabold">Fast</span>
                <Zap className="w-5 h-5 text-[#B1CBFF]" />
              </div>
              <p className="text-xs text-[#F4F7FE]">Redis-cached 307 redirects</p>
            </div>

            <div className="rounded-2xl p-5 bg-[#F4F7FE] border border-[#B1CBFF]/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-extrabold text-[#101010]">Secure</span>
                <ShieldCheck className="w-5 h-5 text-[#1463FF]" />
              </div>
              <p className="text-xs text-[#383838]">JWT Bearer authentication</p>
            </div>

            <div className="rounded-2xl p-5 bg-[#F4F7FE] border border-[#B1CBFF]/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-extrabold text-[#101010]">Async</span>
                <BarChart3 className="w-5 h-5 text-[#1463FF]" />
              </div>
              <p className="text-xs text-[#383838]">Celery background workers</p>
            </div>

            <div className="rounded-2xl p-5 bg-[#F4F7FE] border border-[#B1CBFF]/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-extrabold text-[#101010]">Live</span>
                <Globe className="w-5 h-5 text-[#1463FF]" />
              </div>
              <p className="text-xs text-[#383838]">WebSocket &amp; SSE streams</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 sm:px-8 pb-16">
        <div className="max-w-6xl mx-auto rounded-3xl bg-[#1D1D21] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold uppercase">
              Convert and Manage Your Links Now
            </h2>
            <p className="mt-2 text-sm text-[#C2C2C2] max-w-xl">
              Create your account in seconds and start shortening, organizing, and monitoring
              your links with LinkFlow.
            </p>
          </div>
          <Link
            to={user ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] text-white font-semibold px-6 py-3 rounded-xl transition-colors shrink-0"
          >
            {user ? 'Open Dashboard' : 'Get Started for Free'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#D6D6D6]/60 bg-white py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#383838]">
          <Logo size="sm" />
          <p className="text-xs text-[#383838]">
            © {new Date().getFullYear()} LinkFlow. Built with FastAPI, React &amp; Tailwind CSS.
          </p>
        </div>
      </footer>
    </div>
  );
}
