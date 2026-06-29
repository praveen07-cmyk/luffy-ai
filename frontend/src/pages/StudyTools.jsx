import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ScrollText, Layers, CalendarDays, Sparkles, RotateCw } from 'lucide-react';
import toast from 'react-hot-toast';
import PageTransition from '../animations/PageTransition.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { api } from '../lib/api.js';

const TOOLS = [
  {
    id: 'notes',
    label: 'Notes Generator',
    icon: FileText,
    placeholder: 'Topic, e.g. "Newton\'s Laws of Motion"',
    prompt: (q) => `Generate clear, well-structured study notes on: ${q}. Use headings and bullet points.`,
    mode: 'general',
  },
  {
    id: 'summary',
    label: 'PDF / Text Summariser',
    icon: ScrollText,
    placeholder: 'Paste the text or article you want summarised…',
    prompt: (q) => `Summarise the following into concise key points a student can revise quickly:\n\n${q}`,
    mode: 'general',
    big: true,
  },
  {
    id: 'flashcards',
    label: 'Flashcards Creator',
    icon: Layers,
    placeholder: 'Topic, e.g. "World War 2 key dates"',
    prompt: (q) =>
      `Create 6 study flashcards on "${q}". Format strictly as lines of "Q: ... | A: ..." with no extra text.`,
    mode: 'exam',
  },
  {
    id: 'planner',
    label: 'Study Planner',
    icon: CalendarDays,
    placeholder: 'Goal, e.g. "Prepare for physics final in 7 days"',
    prompt: (q) => `Create a realistic day-by-day study plan for: ${q}. Use a clear schedule format.`,
    mode: 'general',
  },
];

function Flashcards({ text }) {
  const cards = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /q:.*\|.*a:/i.test(l))
    .map((l) => {
      const [q, a] = l.split('|');
      return { q: q.replace(/q:/i, '').trim(), a: a.replace(/a:/i, '').trim() };
    });

  if (!cards.length) return <pre className="whitespace-pre-wrap text-sm text-slate-300">{text}</pre>;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cards.map((c, i) => (
        <FlipCard key={i} {...c} />
      ))}
    </div>
  );
}

function FlipCard({ q, a }) {
  const [flip, setFlip] = useState(false);
  return (
    <button
      onClick={() => setFlip((f) => !f)}
      className="glass-card relative h-32 p-4 text-left transition hover:shadow-neon-sm"
    >
      <span className="absolute right-3 top-3 text-slate-600">
        <RotateCw className="h-4 w-4" />
      </span>
      <p className="text-xs uppercase tracking-wide text-luffy-neon">{flip ? 'Answer' : 'Question'}</p>
      <p className="mt-2 text-sm text-slate-200">{flip ? a : q}</p>
    </button>
  );
}

export default function StudyTools() {
  const [active, setActive] = useState(TOOLS[0]);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setOutput('');
    try {
      const { data } = await api.post('/chat', { message: active.prompt(input), mode: active.mode });
      setOutput(data.response);
    } catch {
      toast.error('Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <PageHeader title="Study Tools" subtitle="AI-powered notes, summaries, flashcards & planning." />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const isActive = active.id === t.id;
          return (
            <motion.button
              key={t.id}
              whileHover={{ y: -4 }}
              onClick={() => {
                setActive(t);
                setOutput('');
                setInput('');
              }}
              className={`glass-card p-4 text-left transition ${
                isActive ? 'shadow-neon ring-1 ring-luffy-neon/40' : ''
              }`}
            >
              <div className={`mb-2 grid h-10 w-10 place-items-center rounded-lg ${isActive ? 'bg-gradient-to-br from-luffy-cyan to-luffy-purple text-white' : 'bg-white/5 text-luffy-neon'}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold">{t.label}</p>
            </motion.button>
          );
        })}
      </div>

      <div className="glass-card p-5">
        {active.big ? (
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={6}
            placeholder={active.placeholder}
            className="input resize-none"
          />
        ) : (
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
            placeholder={active.placeholder}
            className="input"
          />
        )}
        <div className="mt-3 flex justify-end">
          <button onClick={run} disabled={loading || !input.trim()} className="btn-primary">
            <Sparkles className="h-4 w-4" /> {loading ? 'Generating…' : 'Generate'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {(output || loading) && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 glass-card p-6"
          >
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
              <active.icon className="h-4 w-4 text-luffy-neon" /> {active.label} Result
            </h3>
            {loading ? (
              <p className="text-sm text-slate-400">LUFFY AI is thinking…</p>
            ) : active.id === 'flashcards' ? (
              <Flashcards text={output} />
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">
                {output}
              </pre>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
