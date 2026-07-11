import { useState } from 'react';
import { useHabits, calculateStreak, getTodayDateString } from '../hooks/use-habits';
import { HabitForm } from '../components/HabitForm';
import { Habit } from '../lib/db';
import { getIconComponent } from '../lib/icons';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Habits() {
  const { habits, completions, saveHabit, deleteHabit } = useHabits();
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>(undefined);
  
  const today = getTodayDateString();

  const goodHabits = habits.filter(h => h.type === 'good');
  const badHabits = habits.filter(h => h.type === 'bad');

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingHabit(undefined);
    setFormOpen(true);
  };

  const renderHabitList = (list: Habit[], title: string, emoji: string) => {
    if (list.length === 0) return null;
    
    return (
      <div className="space-y-4 mb-8">
        <h2 className="text-xl font-bold flex items-center gap-2 px-2">
          {emoji} {title}
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {list.map((habit, index) => {
            const Icon = getIconComponent(habit.icon);
            const { current } = calculateStreak(habit.id, completions, today);
            
            return (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleEdit(habit)}
                className="glass-card p-4 flex items-center gap-4 cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all"
                style={{ borderLeftWidth: '4px', borderLeftColor: habit.color }}
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                  style={{ backgroundColor: `${habit.color}20`, color: habit.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg truncate text-foreground">{habit.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {habit.category && (
                      <span className="px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-xs font-medium text-muted-foreground">
                        {habit.category}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <span className="text-2xl font-bold font-mono tracking-tighter" style={{ color: habit.color }}>
                    {current}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Streak</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="pt-6 pb-24 space-y-6 relative min-h-full">
      <header className="px-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">All Habits</h1>
        <p className="text-muted-foreground font-medium">Manage your routines and behaviors.</p>
      </header>

      {habits.length === 0 ? (
        <div className="glass-panel p-8 text-center flex flex-col items-center justify-center mt-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl">
            📋
          </div>
          <h3 className="text-xl font-semibold">Your habit list is empty</h3>
          <p className="text-muted-foreground">Create habits you want to build, or bad habits you want to quit.</p>
        </div>
      ) : (
        <div className="mt-8">
          {renderHabitList(goodHabits, "Good Habits", "🌱")}
          {renderHabitList(badHabits, "Habits to Quit", "🚫")}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={handleAddNew}
        className="fixed bottom-24 right-4 md:bottom-8 md:right-8 w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-xl shadow-primary/30 hover:scale-110 hover:rotate-90 transition-all z-40 group"
      >
        <Plus className="w-8 h-8 group-hover:scale-110 transition-transform" />
      </button>

      <HabitForm 
        open={formOpen}
        onOpenChange={setFormOpen}
        initialData={editingHabit}
        onSave={saveHabit}
        onDelete={deleteHabit}
      />
    </div>
  );
}