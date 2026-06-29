import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Coffee, Brain } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api.js';

const FOCUS_MIN = 25;
const BREAK_MIN = 5;

export default function PomodoroTimer() {
  const [mode, setMode] = useState('focus'); // focus | break
  const [seconds, setSeconds] = useState(FOCUS_MIN * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const total = (mode === 'focus' ? FOCUS_MIN : BREAK_MIN) * 60;

  useEffect(() => {
    if (!running) return undefined;
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          handleComplete();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode]);

  const handleComplete = () => {
    setRunning(false);
    if (mode === 'focus') {
      toast.success('Focus session done! +XP logged 🎉');
      api.patch('/auth/study', { minutes: FOCUS_MIN }).catch(() => {});
      switchMode('break');
    } else {
      toast('Break over — back to focus!', { icon: '💪' });
      switchMode('focus');
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setSeconds((m === 'focus' ? FOCUS_MIN : BREAK_MIN) * 60);
  };

  const reset = () => {
    setRunning(false);
    setSeconds(total);
  };

  const pct = ((total - seconds) / total) * 100;
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="glass-card flex flex-col items-center gap-5 p-6 sm:flex-row sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative grid h-28 w-28 place-items-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#pomo)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 45}
              strokeDashoffset={2 * Math.PI * 45 * (1 - pct / 100)}
            />
            <defs>
              <linearGradient id="pomo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#22d3ee" />
                <stop offset="1" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display text-2xl font-bold">{mm}:{ss}</span>
        </div>
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {mode === 'focus' ? (
              <><Brain className="h-4 w-4 text-luffy-neon" /> Focus</>
            ) : (
              <><Coffee className="h-4 w-4 text-amber-300" /> Break</>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {mode === 'focus' ? `${FOCUS_MIN}-minute deep work` : `${BREAK_MIN}-minute rest`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => switchMode('focus')} className={`chip ${mode === 'focus' ? 'border-luffy-neon/50 text-luffy-neon' : ''}`}>
          Focus
        </button>
        <button onClick={() => switchMode('break')} className={`chip ${mode === 'break' ? 'border-amber-400/50 text-amber-300' : ''}`}>
          Break
        </button>
        <button onClick={() => setRunning((r) => !r)} className="btn-primary">
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button onClick={reset} className="btn-ghost px-3">
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
