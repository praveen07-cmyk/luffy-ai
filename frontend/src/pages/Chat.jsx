import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Bot, User as UserIcon, Sparkles, GraduationCap, BookMarked } from 'lucide-react';
import toast from 'react-hot-toast';
import PageTransition from '../animations/PageTransition.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const MODES = [
  { id: 'general', label: 'General', icon: Sparkles },
  { id: 'homework', label: 'Homework', icon: BookMarked },
  { id: 'exam', label: 'Exam Prep', icon: GraduationCap },
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-2">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-luffy-neon"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function Bubble({ role, children }) {
  const isUser = role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
          isUser ? 'bg-white/10' : 'bg-gradient-to-br from-luffy-cyan to-luffy-purple'
        }`}
      >
        {isUser ? <UserIcon className="h-5 w-5" /> : <Bot className="h-5 w-5 text-white" />}
      </div>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser ? 'bg-luffy-blue/20 text-slate-100' : 'glass text-slate-200'
        }`}
      >
        {children}
      </div>
    </motion.div>
  );
}

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('general');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!user?.uid) return;
    api
      .get(`/chat/history/${user.uid}`)
      .then(({ data }) => {
        const flat = data.history.flatMap((h) => [
          { id: `${h._id}-u`, role: 'user', text: h.message },
          { id: `${h._id}-a`, role: 'assistant', text: h.response },
        ]);
        setMessages(flat);
      })
      .catch(() => {});
  }, [user?.uid]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: 'user', text }]);
    setSending(true);
    try {
      const { data } = await api.post('/chat', { message: text, mode });
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.response, source: data.source },
      ]);
      if (data.source === 'fallback' && !data.aiEnabled) {
        toast('Using rule-based fallback (add OpenAI key for full AI)', { icon: '🤖' });
      }
    } catch {
      toast.error('Failed to reach Luffy AI');
      setMessages((m) => [
        ...m,
        { id: `e-${Date.now()}`, role: 'assistant', text: 'Connection error. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const clearChat = async () => {
    if (!user?.uid) return;
    try {
      await api.delete(`/chat/history/${user.uid}`);
      setMessages([]);
      toast.success('Memory cleared');
    } catch {
      toast.error('Could not clear history');
    }
  };

  return (
    <PageTransition className="flex h-[calc(100vh-9rem)] flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Luffy AI</h1>
          <p className="text-sm text-slate-400">Your assistant remembers your conversations.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {MODES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  mode === id ? 'bg-gradient-to-r from-luffy-cyan to-luffy-purple text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </div>
          <button onClick={clearChat} className="btn-ghost px-3 py-2" title="Clear memory">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="glass-card flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 && !sending && (
          <div className="grid h-full place-items-center text-center">
            <div>
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-luffy-cyan to-luffy-purple shadow-neon">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold">Hi, I&apos;m Luffy AI</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-400">
                Ask me anything — homework help, exam prep, or study planning.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {['Explain photosynthesis', 'Plan my exam week', 'Summarise WW2 causes'].map((s) => (
                  <button key={s} onClick={() => setInput(s)} className="chip hover:bg-white/10">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <Bubble key={m.id} role={m.role}>
              {m.text}
            </Bubble>
          ))}
        </AnimatePresence>

        {sending && (
          <Bubble role="assistant">
            <TypingDots />
          </Bubble>
        )}
      </div>

      <div className="mt-4 flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder="Message Luffy AI…  (Enter to send, Shift+Enter for newline)"
          className="input max-h-32 flex-1 resize-none"
        />
        <button onClick={send} disabled={sending || !input.trim()} className="btn-primary h-[46px] px-4">
          <Send className="h-5 w-5" />
        </button>
      </div>
    </PageTransition>
  );
}
