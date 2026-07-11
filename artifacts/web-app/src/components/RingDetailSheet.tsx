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
  const remainingHabits = habits.filter(h => !todayIds.has(h.id));
  const doneHabits = habits.filter(h => todayIds.has(h.id));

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
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl flex flex-col"
            style={{
              maxHeight: '82vh',
              backdropFilter: 'blur(32px)',
              background: 'rgba(15, 8, 30, 0.94)',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 -8px 48px rgba(0,0,0,0.3)',
            }}
          >
            {/* ── Fixed header (never scrolls) ── */}
            <div className="shrink-0 px-6 pt-4 pb-2">
              {/* Drag handle */}
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />

              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-bold text-white">Today's Progress</h2>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3 mb-4">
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
              <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-1">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.8, type: 'spring', bounce: 0.1 }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
            </div>

            {/* ── Scrollable habit lists ── */}
            <div className="flex-1 overflow-y-auto px-6 pb-10 space-y-5 min-h-0">
              {totalCount === 0 && (
                <p className="text-white/40 text-sm text-center py-6">No habits yet.</p>
              )}

              {remainingHabits.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/40">
                    Still to do ({remainingHabits.length})
                  </p>
                  {remainingHabits.map(h => (
                    <HabitRow key={h.id} habit={h} done={false} />
                  ))}
                </div>
              )}

              {doneHabits.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/40">
                    Completed ({doneHabits.length})
                  </p>
                  {doneHabits.map(h => (
                    <HabitRow key={h.id} habit={h} done={true} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function HabitRow({ habit, done }: { habit: Habit; done: boolean }) {
  const Icon = getIconComponent(habit.icon);
  return (
    <div
      className="flex items-center gap-3 rounded-2xl p-3.5"
      style={{
        background: done ? 'rgba(255,255,255,0.03)' : `linear-gradient(135deg, ${habit.color}18, ${habit.color}06)`,
        border: `1px solid ${done ? 'rgba(255,255,255,0.06)' : habit.color + '30'}`,
        opacity: done ? 0.55 : 1,
      }}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${habit.color}28` }}>
        <Icon className="w-4 h-4" style={{ color: habit.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`font-semibold text-sm text-white truncate ${done ? 'line-through opacity-60' : ''}`}>
          {habit.name}
        </div>
        {habit.category && (
          <div className="text-[11px] text-white/40 mt-0.5">{habit.category}</div>
        )}
      </div>
      {done && <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />}
    </div>
  );
}
