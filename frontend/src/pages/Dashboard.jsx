import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  ListChecks,
  Flame,
  Trophy,
  Sparkles,
  ArrowRight,
  BookOpen,
  BarChart3,
  Clock,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import XPBar from '../components/XPBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const QUICK = [
  { to: '/chat', icon: MessageSquare, label: 'Ask Luffy AI', desc: 'Get instant study help' },
  { to: '/study', icon: BookOpen, label: 'Study Tools', desc: 'Notes, flashcards & more' },
  { to: '/tasks', icon: ListChecks, label: 'Task Manager', desc: 'Plan & focus' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', desc: 'Track your progress' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user?.uid) return;
    api
      .get(`/analytics/${user.uid}`)
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null));
  }, [user?.uid]);

  const first = user?.name?.split(' ')[0] || 'Student';

  return (
    <PageTransition>
      <PageHeader title={`Welcome back, ${first} 👋`} subtitle="Here is your command center.">
        <Link to="/chat" className="btn-primary">
          <Sparkles className="h-4 w-4" /> New chat
        </Link>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-5 sm:grid-cols-2">
          <StatCard icon={Trophy} label="Total XP" value={user?.xp ?? 0} sub={user?.level ?? 'Student'} />
          <StatCard icon={Flame} label="Day Streak" value={user?.streak ?? 0} accent="text-amber-300" sub="Keep it alive!" />
          <StatCard
            icon={MessageSquare}
            label="AI Conversations"
            value={stats?.chats ?? 0}
            accent="text-luffy-purple"
          />
          <StatCard
            icon={Clock}
            label="Study Minutes"
            value={stats?.studyMinutes ?? user?.studyMinutes ?? 0}
            accent="text-emerald-300"
          />
        </div>

        <div className="glass-card flex flex-col justify-between p-6">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Trophy className="h-5 w-5 text-luffy-neon" /> Your Rank
            </h3>
            <p className="mt-1 text-sm text-slate-400">Earn XP from chats, tasks & study time.</p>
          </div>
          <div className="mt-6">
            <XPBar xp={user?.xp ?? 0} />
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <h2 className="mt-9 mb-4 text-lg font-semibold text-slate-200">Quick actions</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK.map(({ to, icon: Icon, label, desc }) => (
          <Link key={to} to={to}>
            <motion.div whileHover={{ y: -5 }} className="glass-card group h-full p-5 transition-shadow hover:shadow-neon">
              <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-luffy-cyan/20 to-luffy-purple/20 text-luffy-neon">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-100">{label}</h3>
                <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-1 group-hover:text-luffy-neon" />
              </div>
              <p className="mt-1 text-sm text-slate-400">{desc}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* AI suggestions */}
      <div className="mt-9 glass-card p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="h-5 w-5 text-luffy-neon" /> AI Suggestions
        </h3>
        <ul className="mt-4 space-y-2.5">
          {(stats?.suggestions || ['Loading personalized tips…']).map((s, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-luffy-neon" />
              {s}
            </li>
          ))}
        </ul>
      </div>
    </PageTransition>
  );
}
