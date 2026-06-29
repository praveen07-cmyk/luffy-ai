import { motion } from 'framer-motion';

export default function StatCard({ icon: Icon, label, value, accent = 'text-luffy-neon', sub }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass-card p-5 transition-shadow hover:shadow-neon-sm"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        {Icon && (
          <div className={`grid h-9 w-9 place-items-center rounded-lg bg-white/5 ${accent}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-slate-100">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </motion.div>
  );
}
