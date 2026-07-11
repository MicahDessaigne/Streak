import { useHabits, getTodayDateString, calculateStreak } from '../hooks/use-habits';
import { HabitCard } from '../components/HabitCard';
import { ProgressRing } from '../components/ProgressRing';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Link } from 'wouter';
import { useState } from 'react';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning.';
  if (hour < 18) return 'Good afternoon.';
  return 'Good evening.';
}

export default function Home() {
  const { habits, completions, loading, toggleCompletion } = useHabits();
  const today = getTodayDateString();

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-pulse w-12 h-12 rounded-full bg-primary/20" />
      </div>
    );
  }

  const todayCompletions = completions.filter(c => c.date === today);
  
  // Progress calculation
  const totalWeight = habits.length;
  let currentProgress = 0;
  
  habits.forEach(h => {
    const isCompleted = todayCompletions.some(c => c.habitId === h.id);
    if (h.type === 'good' && isCompleted) currentProgress++;
    if (h.type === 'bad' && !isCompleted) currentProgress++; // bad habits give progress when NOT done, but wait, usually you check it if you failed? 
    // Actually, in streaks, a 'quit' habit is checked when you SUCCEED at not doing it today. So checking it = success.
    // Let's treat checking it as success for both.
    if (isCompleted) currentProgress++;
  });

  const percent = totalWeight === 0 ? 0 : (currentProgress / totalWeight) * 100;

  // Let's get overall streak (min streak across all active habits)
  // Or maybe just total completed days for all habits?
  // Let's just find the max streak across all habits to show a hero badge
  let bestStreak = 0;
  habits.forEach(h => {
    const { current } = calculateStreak(h.id, completions, today);
    if (current > bestStreak) bestStreak = current;
  });

  return (
    <div className="pt-6 pb-20 space-y-8 animate-in fade-in duration-700">
      <header className="flex justify-between items-end px-2">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{getGreeting()}</h1>
          <p className="text-muted-foreground mt-2 font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {bestStreak > 0 && (
          <div className="flex flex-col items-center glass-panel px-4 py-2 rounded-2xl bg-orange-500/10 border-orange-500/20">
            <span className="text-orange-500 font-bold text-xl flex items-center gap-1">
              {bestStreak} <span className="text-lg">🔥</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-orange-500/80">Best Streak</span>
          </div>
        )}
      </header>

      <section className="flex justify-center py-6">
        <ProgressRing progress={percent} size={180} strokeWidth={14} color="hsl(var(--primary))" />
      </section>

      <section>
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="text-xl font-bold">Today's Habits</h2>
        </div>

        {habits.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-8 text-center flex flex-col items-center justify-center space-y-4"
          >
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl">
              🌱
            </div>
            <h3 className="text-xl font-semibold">Your day is a blank slate</h3>
            <p className="text-muted-foreground max-w-sm">
              Add some habits to start building your routine and tracking your streaks.
            </p>
            <Link href="/habits" className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform mt-4 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create Habit
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {habits.map((habit, index) => {
                const isCompleted = todayCompletions.some(c => c.habitId === habit.id);
                return (
                  <motion.div
                    key={habit.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <HabitCard 
                      habit={habit}
                      completed={isCompleted}
                      onToggle={() => toggleCompletion(habit.id, today)}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}