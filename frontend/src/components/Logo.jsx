import { Sparkles } from 'lucide-react';

export default function Logo({ size = 'md', withText = true }) {
  const dim = size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const text = size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`grid ${dim} place-items-center rounded-xl bg-gradient-to-br from-luffy-cyan to-luffy-purple shadow-neon-sm`}
      >
        <Sparkles className="h-1/2 w-1/2 text-white" strokeWidth={2.4} />
      </div>
      {withText && (
        <span className={`font-display font-bold tracking-tight ${text}`}>
          LUFFY<span className="neon-text"> AI</span>
        </span>
      )}
    </div>
  );
}
