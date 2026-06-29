import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  Brain,
  MessageSquare,
  BarChart3,
  ListChecks,
  BookOpen,
  Trophy,
  Shield,
  Zap,
  ArrowRight,
  Github,
  Sparkles,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import AnimatedBackground from '../components/AnimatedBackground.jsx';
import { useGsapReveal } from '../animations/useGsapReveal.js';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  { icon: MessageSquare, title: 'Luffy AI Chat', desc: 'A JARVIS-style assistant with per-user memory, homework help, and exam mode.' },
  { icon: BookOpen, title: 'Study System', desc: 'Notes generator, PDF summariser, flashcards and a smart study planner.' },
  { icon: BarChart3, title: 'Analytics', desc: 'Productivity insights, study-time tracking and AI-generated suggestions.' },
  { icon: ListChecks, title: 'Task Manager', desc: 'Smart priorities, deadline tracking and a built-in Pomodoro focus mode.' },
  { icon: Trophy, title: 'Gamification', desc: 'Earn XP, climb from Student to Luffy Master, collect badges and streaks.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Tailored dashboards for Students, Teachers and Admins.' },
];

const STEPS = [
  { n: '01', t: 'Sign in securely', d: 'Google or GitHub via Firebase Authentication.' },
  { n: '02', t: 'Meet Luffy AI', d: 'Chat with an assistant that remembers your context.' },
  { n: '03', t: 'Level up', d: 'Track progress, earn XP and become a Luffy Master.' },
];

export default function Landing() {
  const heroRef = useRef(null);
  const revealRef = useGsapReveal('[data-reveal]', []);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero]', { y: 40, opacity: 0, duration: 1, stagger: 0.15 });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative overflow-hidden">
      <AnimatedBackground />

      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-luffy-bg/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#roles" className="hover:text-white">For everyone</a>
          </nav>
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn-primary">
            {isAuthenticated ? 'Open App' : 'Launch'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section ref={heroRef} className="relative mx-auto max-w-5xl px-5 pt-20 pb-24 text-center sm:pt-28">
        <div data-hero className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-luffy-neon" />
          Elite Student Intelligence System
        </div>
        <h1 data-hero className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
          Meet <span className="shimmer-text">LUFFY AI</span>
          <br />
          your futuristic study companion
        </h1>
        <p data-hero className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          An Iron-Man-grade AI assistant for students — with memory, study tools, analytics,
          gamification and a cinematic, Apple-level interface.
        </p>
        <div data-hero className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/login" className="btn-primary px-6 py-3 text-base">
            Get started free <ArrowRight className="h-5 w-5" />
          </Link>
          <a href="#features" className="btn-ghost px-6 py-3 text-base">
            <Zap className="h-5 w-5 text-luffy-neon" /> Explore features
          </a>
        </div>

        {/* Floating hero orb */}
        <motion.div
          data-hero
          className="relative mx-auto mt-16 grid h-44 w-44 place-items-center rounded-full bg-gradient-to-br from-luffy-cyan/30 to-luffy-purple/30 shadow-neon"
          animate={{ y: [0, -16, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="absolute inset-0 animate-pulse-glow rounded-full bg-luffy-purple/20 blur-2xl" />
          <Brain className="h-20 w-20 text-white" strokeWidth={1.3} />
        </motion.div>
      </section>

      {/* Stats strip */}
      <section className="mx-auto max-w-5xl px-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ['5', 'XP Levels'],
            ['3', 'User Roles'],
            ['8', 'Core Modules'],
            ['∞', 'AI Memory'],
          ].map(([v, l]) => (
            <div key={l} className="glass-card p-5 text-center">
              <div className="font-display text-3xl font-bold neon-text">{v}</div>
              <div className="mt-1 text-xs text-slate-400">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" ref={revealRef} className="mx-auto max-w-7xl px-5 py-28">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">
            Everything a student needs, <span className="neon-text">reimagined</span>
          </h2>
          <p className="mt-4 text-slate-400">A complete, production-grade platform — not just a chatbot.</p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <motion.div
              key={title}
              data-reveal
              whileHover={{ y: -6 }}
              className="glass-card group p-6 transition-shadow hover:shadow-neon"
            >
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-luffy-cyan/20 to-luffy-purple/20 text-luffy-neon">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 pb-28">
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="glass-card p-7">
              <div className="font-display text-4xl font-bold text-white/10">{s.n}</div>
              <h3 className="mt-3 text-xl font-semibold text-slate-100">{s.t}</h3>
              <p className="mt-2 text-sm text-slate-400">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="mx-auto max-w-7xl px-5 pb-28">
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            { t: '🎓 Student', items: ['AI chat assistant', 'Study tools', 'Task manager', 'Personal dashboard'] },
            { t: '🧑‍🏫 Teacher', items: ['Student analytics', 'Upload materials', 'Generate question papers'] },
            { t: '🛠 Admin', items: ['User management', 'AI logs monitoring', 'System analytics', 'Full control'] },
          ].map((r) => (
            <div key={r.t} className="glass-card p-7">
              <h3 className="text-xl font-semibold">{r.t}</h3>
              <ul className="mt-4 space-y-2 text-sm text-slate-400">
                {r.items.map((i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-luffy-neon" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-5 pb-28">
        <div className="glass-card relative overflow-hidden p-10 text-center sm:p-14">
          <div className="absolute inset-0 bg-grid-glow opacity-50" />
          <div className="relative">
            <h2 className="font-display text-4xl font-bold sm:text-5xl">
              Become a <span className="shimmer-text">Luffy Master</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-400">
              Join the elite student intelligence system. Sign in with Google or GitHub and start now.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/login" className="btn-primary px-6 py-3 text-base">
                Start for free <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="https://github.com/praveen07-cmyk/luffy-ai"
                target="_blank"
                rel="noreferrer"
                className="btn-ghost px-6 py-3 text-base"
              >
                <Github className="h-5 w-5" /> View source
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 sm:flex-row sm:justify-between">
          <Logo size="sm" />
          <p>© {new Date().getFullYear()} LUFFY AI — Elite Student Intelligence System.</p>
        </div>
      </footer>
    </div>
  );
}
