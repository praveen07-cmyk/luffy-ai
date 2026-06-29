import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, Circle, Timer, Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import PageTransition from '../animations/PageTransition.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import PomodoroTimer from '../components/PomodoroTimer.jsx';

const PRIORITY_STYLES = {
  low: 'text-slate-300 border-slate-500/30 bg-slate-500/10',
  medium: 'text-sky-300 border-sky-500/30 bg-sky-500/10',
  high: 'text-amber-300 border-amber-500/30 bg-amber-500/10',
  urgent: 'text-rose-300 border-rose-500/30 bg-rose-500/10',
};

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(true);
  const [focus, setFocus] = useState(false);

  const load = () => {
    if (!user?.uid) return;
    api
      .get(`/tasks/${user.uid}`)
      .then(({ data }) => setTasks(data.tasks))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, [user?.uid]);

  const add = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const { data } = await api.post('/tasks', {
        title,
        priority,
        deadline: deadline || null,
      });
      setTasks((t) => [data.task, ...t]);
      setTitle('');
      setDeadline('');
      setPriority('medium');
      toast.success('Task added');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not add task (DB required)');
    }
  };

  const toggle = async (task) => {
    const status = task.status === 'done' ? 'todo' : 'done';
    try {
      const { data } = await api.patch(`/tasks/${task._id}`, { status });
      setTasks((t) => t.map((x) => (x._id === task._id ? data.task : x)));
      if (status === 'done') toast.success('+20 XP — task complete!');
    } catch {
      toast.error('Update failed');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((t) => t.filter((x) => x._id !== id));
    } catch {
      toast.error('Delete failed');
    }
  };

  const pending = tasks.filter((t) => t.status !== 'done');
  const done = tasks.filter((t) => t.status === 'done');

  return (
    <PageTransition>
      <PageHeader title="Task Manager" subtitle="Smart priorities, deadlines & focus mode.">
        <button onClick={() => setFocus((f) => !f)} className="btn-ghost">
          <Timer className="h-4 w-4 text-luffy-neon" /> {focus ? 'Hide' : 'Focus'} Mode
        </button>
      </PageHeader>

      <AnimatePresence>
        {focus && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <PomodoroTimer />
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={add} className="glass-card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto_auto]">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="input"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input sm:w-36">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="input sm:w-44"
        />
        <button type="submit" className="btn-primary">
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-slate-400">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <div className="glass-card p-10 text-center text-slate-400">
          No tasks yet. Add your first one above. {!user && ''}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <TaskColumn title={`To do (${pending.length})`} tasks={pending} toggle={toggle} remove={remove} />
          <TaskColumn title={`Completed (${done.length})`} tasks={done} toggle={toggle} remove={remove} done />
        </div>
      )}
    </PageTransition>
  );
}

function TaskColumn({ title, tasks, toggle, remove, done }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">{title}</h3>
      <div className="space-y-3">
        <AnimatePresence>
          {tasks.map((task) => (
            <motion.div
              key={task._id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-card flex items-center gap-3 p-4"
            >
              <button onClick={() => toggle(task)} className="shrink-0">
                {done ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                ) : (
                  <Circle className="h-6 w-6 text-slate-500 hover:text-luffy-neon" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${done ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                  {task.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className={`chip border ${PRIORITY_STYLES[task.priority]}`}>
                    <Flag className="h-3 w-3" /> {task.priority}
                  </span>
                  {task.deadline && (
                    <span className="chip text-slate-400">
                      {new Date(task.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => remove(task._id)} className="shrink-0 text-slate-500 hover:text-rose-400">
                <Trash2 className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {tasks.length === 0 && <p className="text-sm text-slate-600">Nothing here yet.</p>}
      </div>
    </div>
  );
}
