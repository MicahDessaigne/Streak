import { useHabits, getTodayDateString, calculateStreak } from '../hooks/use-habits';
import { getIconComponent } from '../lib/icons';
import { Flame, Trophy, Star, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Streaks() {
  const { habits, completions } = useHabits();
  const today = getTodayDateString();

  const habitStats = habits.map(h => {
    const stats = calculateStreak(h.id, completions, today);
    return { habit: h, ...stats };
  }).sort((a, b) => b.current - a.current);

  const bestOverall = Math.max(...habitStats.map(s => s.max), 0);

  const getMilestones = (streak: number) => {
    const milestones = [];
    if (streak >= 7) milestones.push({ icon: Flame, color: 'text-orange-500', label: '7 Days' });
    if (streak >= 30) milestones.push({ icon: Star, color: 'text-yellow-500', label: '30 Days' });
    if (streak >= 100) milestones.push({ icon: Trophy, color: 'text-yellow-400', label: '100 Days' });
    return milestones;
  };

  return (
    <div className="pt-6 pb-24 space-y-8">
      <header className="px-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">Streaks</h1>
        <p className="text-muted-foreground font-medium">Your consistency over time.</p>
      </header>

      {/* Hero Card */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-panel p-8 relative overflow-hidden bg-gradient-to-br from-orange-500/20 to-rose-500/20 border-orange-500/30"
      >
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-orange-500/30 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col items-center text-center">
          <Award className="w-16 h-16 text-orange-500 mb-4" />
          <h2 className="text-xl font-medium text-orange-600 dark:text-orange-400">All-Time Best Streak</h2>
          <div className="text-7xl font-bold font-mono tracking-tighter text-foreground mt-2 mb-2">
            {bestOverall}
          </div>
          <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Days</p>
        </div>
      </motion.div>

      <div className="space-y-4">
        <h3 className="font-bold text-xl px-2">Current Active Streaks</h3>
        {habitStats.filter(s => s.current > 0).length === 0 ? (
          <div className="p-6 text-center text-muted-foreground border border-dashed rounded-xl border-white/20">
            No active streaks right now. Complete a habit today to start one!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {habitStats.filter(s => s.current > 0).map((stat, i) => {
              const Icon = getIconComponent(stat.habit.icon);
              const milestones = getMilestones(stat.current);
              
              return (
                <motion.div
                  key={stat.habit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-4 flex items-center gap-4"
                  style={{ borderLeftWidth: '4px', borderLeftColor: stat.habit.color }}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${stat.habit.color}20`, color: stat.habit.color }}>
                    <Icon className="w-6 h-6" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-lg truncate">{stat.habit.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium text-muted-foreground">Best: {stat.max}</span>
                      {milestones.map((m, idx) => (
                        <div key={idx} className="flex items-center" title={m.label}>
                          <m.icon className={`w-3.5 h-3.5 ${m.color}`} />
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-500 animate-pulse" />
                    <span className="text-3xl font-bold font-mono">{stat.current}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-xl px-2">Needs Attention</h3>
        {habitStats.filter(s => s.current === 0).length === 0 ? (
          <div className="p-6 text-center text-muted-foreground border border-dashed rounded-xl border-white/20">
            You're on fire! All habits are active.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 opacity-70">
            {habitStats.filter(s => s.current === 0).map((stat) => {
              const Icon = getIconComponent(stat.habit.icon);
              
              return (
                <div key={stat.habit.id} className="glass-card p-4 flex items-center gap-4 bg-white/5 grayscale-[50%]">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-black/10 text-muted-foreground">
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground">{stat.habit.name}</h4>
                    <span className="text-xs font-medium text-muted-foreground">Best past streak: {stat.max}</span>
                  </div>
                  
                  <div className="text-xl font-bold font-mono text-muted-foreground">0</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}