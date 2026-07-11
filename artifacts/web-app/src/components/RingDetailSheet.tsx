import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Circle } from 'lucide-react';
import { Habit, Completion } from '../lib/db';
import { getIconComponent } from '../lib/icons';

interface RingDetailSheetProps {
  open: boolean;
  onClose: () => void;
  habits: Habit[];
  completions: Completion[];
  today: string;
  completedCount: number;
  totalCount: number;
  percent: number;
}

export function RingDetailSheet({
  open,
  onClose,
  habits,
  completions,
  today,
  completedCount,
  totalCount,
  percent,
}: RingDetailSheetProps) {
  const remaining = totalCount - completedCount;
  const todayIds = new Set(completions.filter(c => c.date === today).map(c => c.habitId));
  const nextHabit = habits.find(h => !todayIds.has(h.id));

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-6 pb-12 space-y-6"
            style={{
              backdropFilter: 'blur(32px)',
              background: 'rgba(15, 8, 30, 0.92)',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 -8px 48px rgba(0,0,0,0.3)',
            }}
          >
            {/* Handle + header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white">Today's Progress</h2>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.2)' }}>
                <CheckCircle2 className="w-6 h-6 text-green-400 mx-auto mb-1" />
                <div className="text-2xl font-bold text-green-400">{completedCount}</div>
                <div className="text-[11px] text-white/50 uppercase tracking-wider mt-0.5">Done</div>
              </div>
              <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.2)' }}>
                <div className="text-2xl font-bold text-primary mb-1">{Math.round(percent)}%</div>
                <div className="text-[11px] text-white/50 uppercase tracking-wider mt-0.5">Complete</div>
              </div>
              <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.2)' }}>
                <Circle className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                <div className="text-2xl font-bold text-yellow-400">{remaining}</div>
                <div className="text-[11px] text-white/50 uppercase tracking-wider mt-0.5">Left</div>
              </div>
            </div>

            {/* Progress bar */}
            <div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.8, type: 'spring', bounce: 0.1 }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
            </div>

            {/* Next habit */}
            {nextHabit && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-2">Up next</p>
                <NextHabitRow habit={nextHabit} />
              </div>
            )}

            {!nextHabit && totalCount > 0 && (
              <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(34,197,94,0.1)' }}>
                <p className="text-green-400 font-semibold">🎉 All done for today!</p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function NextHabitRow({ habit }: { habit: Habit }) {
  const Icon = getIconComponent(habit.icon);
  return (
    <div
      className="flex items-center gap-3 rounded-2xl p-4"
      style={{
        background: `linear-gradient(135deg, ${habit.color}20, ${habit.color}08)`,
        border: `1px solid ${habit.color}30`,
      }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${habit.color}30` }}>
        <Icon className="w-5 h-5" style={{ color: habit.color }} />
      </div>
      <div>
        <div className="font-semibold text-white">{habit.name}</div>
        {habit.category && <div className="text-xs text-white/50 mt-0.5">{habit.category}</div>}
      </div>
    </div>
  );
}
