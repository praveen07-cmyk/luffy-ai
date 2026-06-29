import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Trophy, Flame, MessageSquare, Clock, Sparkles } from 'lucide-react';
import PageTransition from '../animations/PageTransition.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import XPBar from '../components/XPBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const PIE_COLORS = ['#22d3ee', '#a855f7', '#3b82f6'];

export default function Analytics() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!user?.uid) return;
    api.get(`/analytics/${user.uid}`).then(({ data }) => setData(data)).catch(() => {});
  }, [user?.uid]);

  const taskPie = data
    ? [
        { name: 'Completed', value: data.tasks.completed },
        { name: 'Pending', value: data.tasks.pending },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <PageTransition>
      <PageHeader title="Analytics" subtitle="Your productivity insights & performance." />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Trophy} label="XP" value={data?.xp ?? 0} sub={data?.level ?? 'Student'} />
        <StatCard icon={Flame} label="Streak" value={data?.streak ?? 0} accent="text-amber-300" sub="days" />
        <StatCard icon={MessageSquare} label="AI Chats" value={data?.chats ?? 0} accent="text-luffy-purple" />
        <StatCard icon={Clock} label="Study Min" value={data?.studyMinutes ?? 0} accent="text-emerald-300" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="mb-4 text-lg font-semibold">Weekly AI Interactions</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.weekly || []}>
                <defs>
                  <linearGradient id="ai" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(11,14,31,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="interactions"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  fill="url(#ai)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="mb-4 text-lg font-semibold">Task Completion</h3>
          {taskPie.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={taskPie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>
                    {taskPie.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(11,14,31,0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="grid h-64 place-items-center text-sm text-slate-500">No task data yet.</div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="h-5 w-5 text-luffy-neon" /> AI-Generated Suggestions
          </h3>
          <ul className="space-y-3">
            {(data?.suggestions || []).map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-luffy-neon" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-card p-6">
          <h3 className="mb-4 text-lg font-semibold">Level Progress</h3>
          <XPBar xp={data?.xp ?? user?.xp ?? 0} compact />
        </div>
      </div>
    </PageTransition>
  );
}
