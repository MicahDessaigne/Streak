import { useState, useCallback } from 'react';
import { useHabits, getTodayDateString, calculateStreak } from '../hooks/use-habits';
import { HabitCard } from '../components/HabitCard';
import { ProgressRing } from '../components/ProgressRing';
import { RingDetailSheet } from '../components/RingDetailSheet';
import { HabitDetailSheet } from '../components/HabitDetailSheet';
import { MilestoneCelebration } from '../components/MilestoneCelebration';
import { DayResetBanner } from '../components/DayResetBanner';
import { HabitForm } from '../components/HabitForm';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Flame, Trophy, Sprout } from 'lucide-react';
import { Link } from 'wouter';
import { Habit, Completion } from '../lib/db';

// ── Milestone helpers ──────────────────────────────────────────
const MILESTONES = [7, 30, 100, 365];
const MILESTONE_KEY = 'streaks_milestones_celebrated';

function getCelebrated(): Set<string> {
  try {
    const d = localStorage.getItem(MILESTONE_KEY);
    return d ? new Set(JSON.parse(d)) : new Set();
  } catch { return new Set(); }
}

function markCelebrated(habitId: string, milestone: number) {
  const s = getCelebrated();
  s.add(`${habitId}_${milestone}`);
  localStorage.setItem(MILESTONE_KEY, JSON.stringify([...s]));
}

// ── Greeting ───────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning.';
  if (h < 18) return 'Good afternoon.';
  return 'Good evening.';
}

export default function Home() {
  const { habits, completions, loading, toggleCompletion, saveHabit, deleteHabit } = useHabits();
  const today = getTodayDateString();

  // Sheet state
  const [ringOpen, setRingOpen] = useState(false);
  const [detailHabit, setDetailHabit] = useState<Habit | null>(null);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [milestone, setMilestone] = useState<{ habit: Habit; n: number } | null>(null);

  // ── Derived stats ──────────────────────────────────────────
  const todayCompletions = completions.filter(c => c.date === today);
  const completedCount = habits.filter(h => todayCompletions.some(c => c.habitId === h.id)).length;
  const totalCount = habits.length;
  const percent = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  let bestCurrentStreak = 0;
  let longestEver = 0;
  const habitStreaks: Record<string, number> = {};

  habits.forEach(h => {
    const { current, max } = calculateStreak(h.id, completions, today);
    habitStreaks[h.id] = current;
    if (current > bestCurrentStreak) bestCurrentStreak = current;
    if (max > longestEver) longestEver = max;
  });

  // ── Toggle with milestone check ────────────────────────────
  const handleToggle = useCallback(async (habitId: string) => {
    const isCompleting = !todayCompletions.some(c => c.habitId === habitId);
    await toggleCompletion(habitId, today);

    if (isCompleting) {
      // Compute streak with optimistic +1 completion
      const optimistic: Completion[] = [
        ...completions,
        { id: '__opt__', habitId, date: today, completedAt: '' },
      ];
      const { current } = calculateStreak(habitId, optimistic, today);
      const celebrated = getCelebrated();
      for (const m of MILESTONES) {
        if (current === m && !celebrated.has(`${habitId}_${m}`)) {
          markCelebrated(habitId, m);
          const habit = habits.find(h => h.id === habitId);
          if (habit) setMilestone({ habit, n: m });
          break;
        }
      }
    }
  }, [completions, habits, today, todayCompletions, toggleCompletion]);

  // ── Loading ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-pulse w-12 h-12 rounded-full bg-primary/20" />
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    <>
      <DayResetBanner />

      <div className="pt-6 pb-28 space-y-5 animate-in fade-in duration-500">
        {/* Greeting */}
        <header className="px-2">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{getGreeting()}</h1>
          <p className="text-muted-foreground mt-1 font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </header>

        {/* ── Streak Dashboard ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="relative overflow-hidden rounded-3xl p-5"
          style={{
            background: bestCurrentStreak > 0
              ? 'linear-gradient(135deg, rgba(249,115,22,0.14) 0%, rgba(239,68,68,0.06) 100%)'
              : 'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 24px rgba(0,0,0,0.08)',
          }}
        >
          {/* top glow line */}
          <div className="absolute inset-x-0 top-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(249,115,22,0.5), transparent)' }} />

          <div className="flex items-center justify-between">
            {/* Current streak */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: bestCurrentStreak > 0 ? 'rgba(249,115,22,0.2)' : 'rgba(255,255,255,0.08)' }}>
                <Flame className={`w-7 h-7 ${bestCurrentStreak > 0 ? 'text-orange-400' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <div className={`text-5xl font-bold tracking-tight leading-none ${bestCurrentStreak > 0 ? 'text-orange-400' : 'text-muted-foreground'}`}>
                  {bestCurrentStreak}
                </div>
                <div className="text-sm font-medium text-muted-foreground mt-1">
                  {bestCurrentStreak === 1 ? 'Day' : 'Days'} · Current Streak
                </div>
              </div>
            </div>

            {/* Longest ever */}
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="flex items-center gap-1.5 text-yellow-400">
                <Trophy className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Best</span>
              </div>
              <div className="text-2xl font-bold text-foreground">{longestEver}</div>
              <div className="text-xs text-muted-foreground">{longestEver === 1 ? 'day' : 'days'}</div>
            </div>
          </div>
        </motion.div>

        {/* ── Tappable Progress Ring ────────────────────────── */}
        <div className="flex justify-center">
          <motion.button
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            onClick={() => setRingOpen(true)}
            className="relative"
            aria-label="View today's progress details"
          >
            <ProgressRing
              progress={percent}
              size={130}
              strokeWidth={12}
              color="hsl(var(--primary))"
              label={totalCount === 0 ? '—' : `${completedCount}/${totalCount}`}
              sublabel="tap for details"
            />
            {/* Subtle glow behind ring */}
            <div className="absolute inset-0 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.12), transparent 70%)' }} />
          </motion.button>
        </div>

        {/* ── Today's Habits ────────────────────────────────── */}
        <section>
          <div className="flex justify-between items-center mb-3 px-2">
            <h2 className="text-xl font-bold">Today's Habits</h2>
          </div>

          {habits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl p-8 text-center flex flex-col items-center justify-center space-y-4"
              style={{
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
              }}
            >
              <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center">
                <Sprout className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Your day is a blank slate</h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                Add your first habit to start building your streaks.
              </p>
              <Link
                href="/habits"
                className="px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-semibold shadow-lg shadow-primary/25 hover:scale-105 transition-transform mt-2 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add a Habit
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence>
                {habits.map((habit, index) => {
                  const isCompleted = todayCompletions.some(c => c.habitId === habit.id);
                  return (
                    <motion.div
                      key={habit.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.06 }}
                    >
                      <HabitCard
                        habit={habit}
                        completed={isCompleted}
                        streak={habitStreaks[habit.id]}
                        onToggle={() => handleToggle(habit.id)}
                        onDetail={() => setDetailHabit(habit)}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>

      {/* FAB */}
      <Link href="/habits">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xl shadow-primary/30 z-40"
          aria-label="Add habit"
        >
          <Plus className="w-7 h-7" strokeWidth={2.5} />
        </motion.button>
      </Link>

      {/* ── Sheets / Overlays ──────────────────────────────── */}
      <RingDetailSheet
        open={ringOpen}
        onClose={() => setRingOpen(false)}
        habits={habits}
        completions={completions}
        today={today}
        completedCount={completedCount}
        totalCount={totalCount}
        percent={percent}
      />

      <HabitDetailSheet
        habit={detailHabit}
        completions={completions}
        onClose={() => setDetailHabit(null)}
        onEdit={h => { setDetailHabit(null); setEditHabit(h); }}
      />

      {editHabit && (
        <HabitForm
          open={!!editHabit}
          onOpenChange={open => { if (!open) setEditHabit(null); }}
          initialData={editHabit}
          onSave={async h => { await saveHabit(h); setEditHabit(null); }}
          onDelete={async id => { await deleteHabit(id); setEditHabit(null); }}
        />
      )}

      <AnimatePresence>
        {milestone && (
          <MilestoneCelebration
            key={`${milestone.habit.id}_${milestone.n}`}
            milestone={milestone.n}
            habitName={milestone.habit.name}
            onDismiss={() => setMilestone(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
