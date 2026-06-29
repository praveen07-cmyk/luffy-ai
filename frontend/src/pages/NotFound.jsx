import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground.jsx';

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center px-5 text-center">
      <AnimatedBackground />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-8xl font-bold shimmer-text">404</h1>
        <p className="mt-4 text-lg text-slate-300">This sector of the system doesn&apos;t exist.</p>
        <Link to="/" className="btn-primary mt-8 px-6 py-3">
          <Home className="h-5 w-5" /> Back to base
        </Link>
      </motion.div>
    </div>
  );
}
