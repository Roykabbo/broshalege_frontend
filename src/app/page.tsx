import Link from 'next/link';
import { BookOpen } from 'lucide-react';

const features = [
  {
    icon: '📢',
    title: 'Institution Feed',
    desc: 'Stay connected with posts, notices, and announcements from your institution in a shared timeline.',
  },
  {
    icon: '💬',
    title: 'Direct Messaging',
    desc: 'Send private messages to classmates and peers within your institution — no phone numbers needed.',
  },
  {
    icon: '👥',
    title: 'Class Groups',
    desc: 'Auto-formed groups for every batch. Your CR posts announcements, pins updates, and keeps everyone informed.',
  },
  {
    icon: '📅',
    title: 'Academic Calendar',
    desc: 'Institution events, class schedules, exam dates, and cancellations — all in one calendar.',
  },
  {
    icon: '🔍',
    title: 'People Directory',
    desc: 'Find classmates, view profiles, and explore your academic community by department or batch.',
  },
  {
    icon: '📚',
    title: 'Reading Room',
    desc: 'A virtual study space with live timers, leaderboards, and real-time accountability. Star feature.',
    highlight: true,
  },
];

const steps = [
  {
    n: '01',
    title: 'Create your account',
    desc: 'Sign up in under a minute as a student or institution admin.',
  },
  {
    n: '02',
    title: 'Join your institution',
    desc: 'Search for your university or school and submit a membership request. Admins verify and approve you.',
  },
  {
    n: '03',
    title: 'Start engaging',
    desc: "Browse your institution's feed, find your class group, message peers, and open the Reading Room to study together.",
  },
];

const leaderboard = [
  { rank: 1, name: 'Ahmed Rahman', time: '5h 45m', active: true, medal: '🥇' },
  { rank: 2, name: 'Sara Hossain', time: '4h 20m', active: false, medal: '🥈' },
  { rank: 3, name: 'Kabbo Islam', time: '3h 50m', active: true, medal: '🥉' },
  { rank: 4, name: 'You', time: '3h 20m', active: true, medal: null, isYou: true },
  { rank: 5, name: 'Nadia Ahmed', time: '2h 10m', active: false, medal: null },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'var(--font-inter, Inter, sans-serif)' }}>

      {/* ━━━ Navbar ━━━ */}
      <nav className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-5 md:px-10 bg-white/95 backdrop-blur-md border-b border-stone-100">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-md bg-[#cc7722] flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-white font-black text-xs leading-none">B</span>
          </div>
          <span className="font-bold text-stone-900 tracking-tight text-[15px]">BroShaLege</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden sm:block text-sm text-stone-600 hover:text-stone-900 px-4 py-1.5 rounded-lg hover:bg-stone-100 transition-colors font-medium"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="text-sm bg-stone-900 text-white px-4 py-1.5 rounded-lg hover:bg-stone-700 transition-colors font-medium"
          >
            Get started →
          </Link>
        </div>
      </nav>

      {/* ━━━ Hero ━━━ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-stone-950 pt-14">
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        {/* Warm glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] rounded-full blur-[120px]" style={{ background: 'radial-gradient(ellipse, rgba(204,119,34,0.14) 0%, transparent 70%)' }} />
        <div className="absolute top-1/4 right-1/4 w-72 h-72 rounded-full blur-3xl" style={{ background: 'rgba(120, 70, 20, 0.08)' }} />

        <div className="relative z-10 max-w-3xl mx-auto text-center px-6">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium mb-8 tracking-wide" style={{ borderColor: 'rgba(204,119,34,0.3)', background: 'rgba(204,119,34,0.1)', color: '#cc7722' }}>
            <span className="h-1.5 w-1.5 rounded-full inline-block animate-pulse" style={{ background: '#cc7722' }} />
            Academic Social Network
          </div>

          {/* Headline */}
          <h1 className="font-bold text-white leading-[1.08] tracking-tight mb-5" style={{ fontSize: 'clamp(2.4rem, 5.5vw, 3.8rem)' }}>
            Your campus,
            <br />
            <span style={{ color: '#cc7722' }}>your community.</span>
          </h1>

          <p className="text-stone-400 leading-relaxed max-w-lg mx-auto mb-10" style={{ fontSize: '1.05rem' }}>
            BroShaLege connects students and institutions on one platform — feeds, groups, messaging, calendars, and a Reading Room that makes studying a shared experience.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-white rounded-xl font-semibold text-sm transition-all"
              style={{ background: '#cc7722' }}
              onMouseOver={undefined}
            >
              Join your institution
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 border border-stone-700 text-stone-400 rounded-xl font-medium text-sm hover:border-stone-500 hover:text-stone-200 transition-all"
            >
              Already a member? Sign in
            </Link>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2" style={{ opacity: 0.25 }}>
          <span className="text-stone-500 text-[10px] tracking-[0.2em] uppercase">Scroll</span>
          <div className="h-6 w-px" style={{ background: 'linear-gradient(to bottom, #78716c, transparent)' }} />
        </div>
      </section>

      {/* ━━━ Features ━━━ */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-3" style={{ color: '#cc7722' }}>
              Platform
            </p>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-stone-900 leading-tight">
              Everything your academic life needs
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <div
                key={f.title}
                className={`rounded-2xl p-6 border transition-all ${
                  f.highlight
                    ? 'border-amber-200/60'
                    : 'border-stone-100 bg-stone-50/70 hover:border-stone-200 hover:bg-stone-50'
                }`}
                style={
                  f.highlight
                    ? { background: 'linear-gradient(135deg, rgba(204,119,34,0.06) 0%, rgba(251,191,36,0.04) 100%)' }
                    : {}
                }
              >
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center text-xl mb-4 ${
                    f.highlight ? '' : 'bg-white border border-stone-200'
                  }`}
                  style={f.highlight ? { background: 'rgba(204,119,34,0.12)', border: '1px solid rgba(204,119,34,0.2)' } : {}}
                >
                  {f.icon}
                </div>
                <h3 className="font-semibold text-stone-900 mb-1.5 text-[15px] flex items-center gap-2">
                  {f.title}
                  {f.highlight && (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full" style={{ color: '#cc7722', background: 'rgba(204,119,34,0.12)' }}>
                      ★ Featured
                    </span>
                  )}
                </h3>
                <p className="text-sm text-stone-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ Reading Room Spotlight ━━━ */}
      <section className="py-24 px-6 overflow-hidden" style={{ background: '#0c0b09' }}>
        <div className="max-w-5xl mx-auto">

          {/* Header */}
          <div className="text-center mb-16">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-3" style={{ color: '#cc7722' }}>
              Reading Room
            </p>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-white leading-tight mb-4">
              Studying is better together
            </h2>
            <p className="text-stone-500 max-w-md mx-auto text-sm leading-relaxed">
              Toggle into the Reading Room, join your classmates in a virtual study session, and let the leaderboard do the motivating.
            </p>
          </div>

          {/* Mock app UI */}
          <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">

            {/* Panel 1 — Status + Stats */}
            <div className="rounded-2xl p-6 space-y-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-stone-600 mb-0.5">Reading Room</p>
                <p className="text-white font-semibold text-sm">CSE — Batch 21</p>
              </div>

              {/* Toggle */}
              <div className="flex flex-col items-center gap-4 py-5">
                <div className="relative">
                  {/* Outer glow ring */}
                  <div
                    className="absolute inset-0 rounded-full animate-pulse"
                    style={{ background: 'rgba(204,119,34,0.25)', filter: 'blur(16px)', transform: 'scale(1.3)' }}
                  />
                  <div
                    className="relative h-20 w-20 rounded-full flex items-center justify-center shadow-2xl"
                    style={{ background: '#cc7722', boxShadow: '0 0 40px rgba(204,119,34,0.5)' }}
                  >
                    <BookOpen className="h-8 w-8 text-white" />
                  </div>
                  {/* Online dot */}
                  <span
                    className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center"
                    style={{ background: '#22c55e', borderColor: '#0c0b09' }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-stone-300 text-sm font-medium">Reading now</p>
                  <p className="font-mono font-bold text-2xl tracking-widest mt-0.5" style={{ color: '#cc7722' }}>
                    02:34:17
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-[10px] text-stone-600 uppercase tracking-wider mb-1">Today</p>
                  <p className="text-white font-bold text-xl">3h 20m</p>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-[10px] text-stone-600 uppercase tracking-wider mb-1">This week</p>
                  <p className="text-white font-bold text-xl">14h 45m</p>
                </div>
              </div>

              {/* Scope toggle */}
              <div className="flex rounded-lg overflow-hidden text-xs" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex-1 py-1.5 text-center font-semibold text-white" style={{ background: 'rgba(204,119,34,0.3)', color: '#e8a855' }}>
                  My Class
                </div>
                <div className="flex-1 py-1.5 text-center text-stone-600">
                  Institution
                </div>
              </div>
            </div>

            {/* Panel 2 — Leaderboard */}
            <div className="rounded-2xl p-6 space-y-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-center justify-between">
                <p className="text-white font-semibold text-sm">Leaderboard</p>
                <div className="flex rounded-lg overflow-hidden text-[11px]" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="px-3 py-1 font-semibold text-white" style={{ background: 'rgba(204,119,34,0.4)' }}>Today</span>
                  <span className="px-3 py-1 text-stone-600">Week</span>
                </div>
              </div>

              <div className="space-y-1">
                {leaderboard.map((entry) => (
                  <div
                    key={entry.rank}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                    style={
                      entry.isYou
                        ? { background: 'rgba(204,119,34,0.13)', border: '1px solid rgba(204,119,34,0.28)' }
                        : { background: 'rgba(255,255,255,0.02)' }
                    }
                  >
                    <span className="text-sm w-5 text-center shrink-0" style={{ color: entry.medal ? undefined : '#78716c' }}>
                      {entry.medal ?? `${entry.rank}`}
                    </span>
                    <span
                      className="flex-1 text-sm truncate"
                      style={entry.isYou ? { color: '#e8a855', fontWeight: 600 } : { color: '#a8a29e' }}
                    >
                      {entry.name}
                    </span>
                    <span className="text-xs font-mono shrink-0" style={{ color: '#57534e' }}>
                      {entry.time}
                    </span>
                    {entry.active && (
                      <span className="h-1.5 w-1.5 rounded-full shrink-0 animate-pulse" style={{ background: '#22c55e' }} />
                    )}
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-center pt-1" style={{ color: '#44403c' }}>
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5 align-middle" />
                Currently reading
              </p>
            </div>
          </div>

          {/* Three callouts */}
          <div className="grid sm:grid-cols-3 gap-6 mt-14 max-w-3xl mx-auto text-center">
            {[
              {
                icon: '⏱',
                title: 'Auto-tracked time',
                desc: 'No manual logging. Start reading, stop reading — the timer handles everything.',
              },
              {
                icon: '🏆',
                title: 'Live leaderboards',
                desc: 'Compete with your class or entire institution. Rankings update in real time.',
              },
              {
                icon: '📊',
                title: 'Personal stats',
                desc: 'Daily and weekly totals help you visualise and improve your study habits.',
              },
            ].map((c) => (
              <div key={c.title}>
                <div className="text-2xl mb-3">{c.icon}</div>
                <p className="font-semibold text-sm mb-1.5" style={{ color: '#d6d3d1' }}>{c.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: '#57534e' }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ How it works ━━━ */}
      <section className="py-24 px-6 bg-stone-50">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-3" style={{ color: '#cc7722' }}>
              Getting started
            </p>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-stone-900 leading-tight">
              Three steps in
            </h2>
          </div>

          <div className="space-y-3">
            {steps.map((step) => (
              <div key={step.n} className="flex gap-5 p-6 bg-white rounded-2xl border border-stone-100">
                <span className="font-black leading-none shrink-0 select-none" style={{ fontSize: '2rem', color: '#e7e5e4' }}>
                  {step.n}
                </span>
                <div className="pt-0.5">
                  <h3 className="font-semibold text-stone-900 mb-1 text-[15px]">{step.title}</h3>
                  <p className="text-stone-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ Final CTA ━━━ */}
      <section className="py-24 px-6 text-center relative overflow-hidden" style={{ background: '#111110' }}>
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, rgba(204,119,34,0.11) 0%, transparent 68%)' }}
        />
        <div className="relative z-10 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">
            Your institution is already here.
            <br />
            <span style={{ color: '#cc7722' }}>Are you?</span>
          </h2>
          <p className="text-sm leading-relaxed mb-10" style={{ color: '#78716c' }}>
            Join your classmates, track your study hours, and stay in sync with your academic community — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-3 text-white rounded-xl font-semibold text-sm transition-all"
              style={{ background: '#cc7722' }}
            >
              Create your account
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-8 py-3 rounded-xl font-medium text-sm transition-all"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#78716c' }}
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ━━━ Footer ━━━ */}
      <footer className="py-7 px-6" style={{ background: '#0a0a09', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-[#cc7722] flex items-center justify-center shrink-0">
              <span className="text-white font-black text-[10px] leading-none">B</span>
            </div>
            <span className="font-semibold text-sm" style={{ color: '#57534e' }}>BroShaLege</span>
          </div>
          <p className="text-[11px]" style={{ color: '#3c3836' }}>
            Brother Share Knowledge · Academic Social Network
          </p>
          <div className="flex items-center gap-5 text-xs" style={{ color: '#44403c' }}>
            <Link href="/login" className="hover:text-stone-400 transition-colors">Sign in</Link>
            <Link href="/register" className="hover:text-stone-400 transition-colors">Register</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
