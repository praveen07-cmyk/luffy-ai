import { motion } from 'framer-motion';

export const LEVELS = [
  { name: 'Student', min: 0 },
  { name: 'Learner', min: 250 },
  { name: 'Genius', min: 750 },
  { name: 'Elite', min: 1800 },
  { name: 'Luffy Master', min: 4000 },
];

export function levelProgress(xp = 0) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].min) idx = i;
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  if (!next) return { current, next: null, pct: 100, toNext: 0 };
  const pct = Math.min(100, ((xp - current.min) / (next.min - current.min)) * 100);
  return { current, next, pct, toNext: next.min - xp };
}

export default function XPBar({ xp = 0, compact = false }) {
  const { current, next, pct, toNext } = levelProgress(xp);
  return (
    <div className={compact ? '' : 'glass-card p-4'}>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-200">{current.name}</span>
        <span className="text-slate-400">
          {next ? `${toNext} XP → ${next.name}` : 'Max level'}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-luffy-cyan via-luffy-blue to-luffy-purple"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      {!compact && <div className="mt-1.5 text-right text-xs text-slate-500">{xp} XP</div>}
    </div>
  );
}
