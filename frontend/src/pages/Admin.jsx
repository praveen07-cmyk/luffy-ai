import { useEffect, useState } from 'react';
import { Users, MessageSquare, ListChecks, Shield, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import PageTransition from '../animations/PageTransition.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { api } from '../lib/api.js';

const ROLES = ['student', 'teacher', 'admin'];

export default function Admin() {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);

  const loadAll = () => {
    api.get('/admin/analytics').then(({ data }) => setStats(data)).catch(() => {});
    api.get('/admin/users').then(({ data }) => setUsers(data.users)).catch(() => {});
    api.get('/admin/logs').then(({ data }) => setLogs(data.logs)).catch(() => {});
  };

  useEffect(loadAll, []);

  const changeRole = async (uid, role) => {
    try {
      const { data } = await api.patch(`/admin/users/${uid}/role`, { role });
      setUsers((u) => u.map((x) => (x.uid === uid ? data.user : x)));
      toast.success(`Role updated to ${role}`);
    } catch {
      toast.error('Could not update role');
    }
  };

  return (
    <PageTransition>
      <PageHeader title="Admin Panel" subtitle="Full system control & monitoring.">
        <span className="chip text-luffy-neon">
          <Shield className="h-3.5 w-3.5" /> Admin
        </span>
      </PageHeader>

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard icon={Users} label="Total Users" value={stats?.totals?.users ?? 0} />
        <StatCard icon={MessageSquare} label="AI Messages" value={stats?.totals?.chats ?? 0} accent="text-luffy-purple" />
        <StatCard icon={ListChecks} label="Tasks" value={stats?.totals?.tasks ?? 0} accent="text-emerald-300" />
      </div>

      <div className="mt-6 flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
        {[
          ['users', 'Users'],
          ['logs', 'AI Logs'],
          ['leaderboard', 'Leaderboard'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
              tab === id ? 'bg-gradient-to-r from-luffy-cyan to-luffy-purple text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 glass-card overflow-hidden">
        {tab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">XP</th>
                  <th className="px-5 py-3">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.uid} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-5 py-3 font-medium text-slate-100">{u.name || '—'}</td>
                    <td className="px-5 py-3 text-slate-400">{u.email}</td>
                    <td className="px-5 py-3 text-slate-300">{u.xp ?? 0}</td>
                    <td className="px-5 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.uid, e.target.value)}
                        className="input w-32 py-1.5 text-xs capitalize"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                      No users yet (requires MongoDB connection).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'logs' && (
          <div className="max-h-[28rem] divide-y divide-white/5 overflow-y-auto">
            {logs.map((l) => (
              <div key={l._id} className="p-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Activity className="h-3.5 w-3.5" />
                  {new Date(l.timestamp).toLocaleString()} · {l.uid} · {l.mode} · {l.source}
                </div>
                <p className="mt-1.5 text-sm text-slate-300"><strong>Q:</strong> {l.message}</p>
                <p className="mt-1 text-sm text-slate-400 line-clamp-2"><strong>A:</strong> {l.response}</p>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="p-10 text-center text-slate-500">No AI logs yet.</div>
            )}
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="divide-y divide-white/5">
            {(stats?.topUsers || []).map((u, i) => (
              <div key={u._id || i} className="flex items-center gap-4 p-4">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-white/5 font-bold text-luffy-neon">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-100">{u.name || u.email}</p>
                  <p className="text-xs text-slate-500 capitalize">{u.level} · {u.role}</p>
                </div>
                <span className="font-display font-bold text-slate-200">{u.xp} XP</span>
              </div>
            ))}
            {(!stats?.topUsers || stats.topUsers.length === 0) && (
              <div className="p-10 text-center text-slate-500">No ranked users yet.</div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
