import { motion, AnimatePresence } from 'framer-motion';
import { X, Flame, Trophy, CheckCircle2, CalendarX2, Pencil } from 'lucide-react';
import { Habit, Completion } from '../lib/db';
import { getIconComponent } from '../lib/icons';
import { calculateStreak, getTodayDateString } from '../hooks/use-habits';

interface HabitDetailSheetProps {
  habit: Habit | null;
  completions: Completion[];
  onClose: () => void;
  onEdit: (habit: Habit) => void;
}

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}

function getLastMissed(habitId: string, completions: Completion[], today: string): string | null {
  const datesSet = new Set(completions.filter(c => c.habitId === habitId).map(c => c.date));
  const d = new Date(today + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  for (let i = 0; i < 60; i++) {
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!datesSet.has(ds)) return ds;
    d.setDate(d.getDate() - 1);
  }
  return null;
}

export function HabitDetailSheet({ habit, completions, onClose, onEdit }: HabitDetailSheetProps) {
  const today = getTodayDateString();

  const stats = habit ? (() => {
    const { current, max } = calculateStreak(habit.id, completions, today);
    const habitCompletions = completions.filter(c => c.habitId === habit.id);
    const createdAt = new Date(habit.createdAt + 'T00:00:00');
    const daysSince = Math.max(1, Math.ceil((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24)));
    const completionRate = Math.round((habitCompletions.length / daysSince) * 100);
    const lastMissed = getLastMissed(habit.id, completions, today);
    return { current, max, completionRate, lastMissed, total: habitCompletions.length };
  })() : null;

  const Icon = habit ? getIconComponent(habit.icon) : null;

  return (
    <AnimatePresence>
      {habit && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl pb-12 overflow-hidden"
            style={{
              backdropFilter: 'blur(32px)',
              background: 'rgba(12, 6, 26, 0.94)',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 -8px 48px rgba(0,0,0,0.4)',
            }}
          >
            {/* Header accent */}
            <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, transparent, ${habit.color}, transparent)` }} />

            <div className="p-6 space-y-6">
              {/* Drag handle + close */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${habit.color}25` }}>
                    {Icon && <Icon className="w-6 h-6" style={{ color: habit.color }} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{habit.name}</h2>
                    {habit.category && <p className="text-sm text-white/50 mt-0.5">{habit.category}</p>}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/50 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats grid */}
              {stats && (
                <div className="grid grid-cols-2 gap-3">
                  <StatCard
                    icon={<Flame className="w-5 h-5 text-orange-400" />}
                    value={`${stats.current} days`}
                    label="Current streak"
                    accent="rgba(249,115,22,0.12)"
                    border="rgba(249,115,22,0.2)"
                  />
                  <StatCard
                    icon={<Trophy className="w-5 h-5 text-yellow-400" />}
                    value={`${stats.max} days`}
                    label="Longest streak"
                    accent="rgba(234,179,8,0.12)"
                    border="rgba(234,179,8,0.2)"
                  />
                  <StatCard
                    icon={<CheckCircle2 className="w-5 h-5 text-green-400" />}
                    value={`${stats.completionRate}%`}
                    label={`${stats.total} completions`}
                    accent="rgba(34,197,94,0.12)"
                    border="rgba(34,197,94,0.2)"
                  />
                  <StatCard
                    icon={<CalendarX2 className="w-5 h-5 text-red-400" />}
                    value={stats.lastMissed ? formatDate(stats.lastMissed) : 'Never!'}
                    label="Last missed"
                    accent="rgba(239,68,68,0.12)"
                    border="rgba(239,68,68,0.2)"
                  />
                </div>
              )}

              {/* Description / notes */}
              {habit.description && (
                <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-1.5">Notes</p>
                  <p className="text-sm text-white/70 leading-relaxed">{habit.description}</p>
                </div>
              )}

              {/* Started date */}
              <p className="text-xs text-white/30 text-center">
                Started {formatDate(habit.createdAt)}
              </p>

              {/* Edit button */}
              <button
                onClick={() => { onClose(); onEdit(habit); }}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-semibold text-white"
                style={{ background: `linear-gradient(135deg, ${habit.color}80, ${habit.color}50)`, border: `1px solid ${habit.color}40` }}
              >
                <Pencil className="w-4 h-4" />
                Edit habit
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function StatCard({ icon, value, label, accent, border }: {
  icon: React.ReactNode; value: string; label: string; accent: string; border: string;
}) {
  return (
    <div className="rounded-2xl p-4" style={{ background: accent, border: `1px solid ${border}` }}>
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <div className="text-lg font-bold text-white leading-tight">{value}</div>
      <div className="text-[11px] text-white/45 mt-0.5">{label}</div>
    </div>
  );
}
