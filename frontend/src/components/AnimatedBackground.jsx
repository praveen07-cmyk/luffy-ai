import { motion } from 'framer-motion';

const blobs = [
  { c: 'bg-luffy-purple/30', size: 420, top: '-8%', left: '-6%', d: 0 },
  { c: 'bg-luffy-cyan/25', size: 360, top: '10%', right: '-8%', d: 1.5 },
  { c: 'bg-luffy-blue/25', size: 480, bottom: '-12%', left: '20%', d: 3 },
];

/** Floating glowing background shapes + subtle grid. Fixed, non-interactive. */
export default function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-grid-glow opacity-60" />
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-3xl ${b.c}`}
          style={{
            width: b.size,
            height: b.size,
            top: b.top,
            left: b.left,
            right: b.right,
            bottom: b.bottom,
          }}
          animate={{ y: [0, -30, 0], x: [0, 20, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 12 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: b.d }}
        />
      ))}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
    </div>
  );
}
