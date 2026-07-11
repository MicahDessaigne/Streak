import { motion, AnimatePresence } from 'framer-motion';
import { Flame, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface MilestoneCelebrationProps {
  milestone: number;
  habitName: string;
  onDismiss: () => void;
}

const COLORS = ['#f97316', '#a855f7', '#3b82f6', '#22c55e', '#eab308', '#ec4899', '#06b6d4'];

// deterministic particles seeded by index to avoid random
const PARTICLES = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  color: COLORS[i % COLORS.length],
  x: Math.sin(i * 1.3) * 180,
  y: -(Math.abs(Math.cos(i * 0.9)) * 420 + 80),
  rotate: i * 37,
  delay: (i % 6) * 0.06,
  size: 6 + (i % 4) * 3,
  shape: i % 3, // 0=square, 1=circle, 2=rect
}));

const MILESTONE_LABELS: Record<number, string> = {
  7: '1 week',
  30: '30 days',
  100: '100 days',
  365: '1 year',
};

export function MilestoneCelebration({ milestone, habitName, onDismiss }: MilestoneCelebrationProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if ('vibrate' in navigator) navigator.vibrate([50, 30, 80]);
    timerRef.current = setTimeout(onDismiss, 5000);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={onDismiss}
    >
      {/* Confetti particles */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        {PARTICLES.map(p => (
          <motion.div
            key={p.id}
            className="absolute rounded-sm"
            style={{
              width: p.shape === 2 ? p.size * 0.5 : p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: p.shape === 1 ? '50%' : '2px',
            }}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            animate={{ x: p.x, y: p.y, rotate: p.rotate, opacity: 0 }}
            transition={{ duration: 1.4, delay: p.delay, ease: [0.2, 0.8, 0.4, 1] }}
          />
        ))}
      </div>

      {/* Card */}
      <motion.div
        initial={{ scale: 0.5, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 22 }}
        className="relative rounded-3xl p-8 text-center max-w-sm mx-4 flex flex-col items-center gap-4"
        style={{
          background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(168,85,247,0.15))',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.15)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Glow orb */}
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-24 h-24 rounded-full flex items-center justify-center"
          style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.4), rgba(249,115,22,0.05))' }}
        >
          <Flame className="w-12 h-12 text-orange-400" />
        </motion.div>

        <div>
          <div className="text-5xl font-bold text-orange-400 tracking-tight">{milestone}</div>
          <div className="text-lg font-semibold text-white mt-1">{MILESTONE_LABELS[milestone] ?? `${milestone} days`}</div>
        </div>

        <p className="text-white/80 text-sm leading-relaxed">
          You've kept <span className="font-semibold text-white">"{habitName}"</span> alive for{' '}
          <span className="text-orange-300 font-semibold">{MILESTONE_LABELS[milestone] ?? `${milestone} days`}</span>.
          That's something to be proud of. 🔥
        </p>

        <button
          onClick={onDismiss}
          className="mt-2 px-8 py-3 rounded-2xl font-semibold text-white shadow-lg"
          style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
        >
          Keep going!
        </button>
      </motion.div>
    </motion.div>
  );
}
