import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Habit } from '../lib/db';
import { getIconComponent } from '../lib/icons';
import { cn } from '@/lib/utils';

interface HabitCardProps {
  habit: Habit;
  completed: boolean;
  onToggle: () => void;
  onClick?: () => void;
  streak?: number;
}

export function HabitCard({ habit, completed, onToggle, onClick, streak }: HabitCardProps) {
  const Icon = getIconComponent(habit.icon);
  const isBad = habit.type === 'bad';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative overflow-hidden glass-card group cursor-pointer border-l-4",
        completed ? "opacity-75" : ""
      )}
      style={{ borderLeftColor: habit.color }}
      onClick={onClick}
    >
      {/* Background fill animation when completed */}
      <motion.div 
        className="absolute inset-0 z-0 opacity-10"
        initial={false}
        animate={{ 
          backgroundColor: completed ? habit.color : 'transparent',
          scale: completed ? 1 : 0
        }}
        transition={{ duration: 0.3 }}
      />
      
      <div className="relative z-10 flex items-center p-4 gap-4">
        <button
          className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 shadow-sm",
            completed ? "text-white" : "text-muted-foreground hover:scale-110"
          )}
          style={{ 
            backgroundColor: completed ? habit.color : `${habit.color}20`,
            color: completed ? '#fff' : habit.color
          }}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
        >
          {completed && !isBad ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
              <Check className="w-6 h-6" />
            </motion.div>
          ) : completed && isBad ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
              <Check className="w-6 h-6" />
            </motion.div>
          ) : (
            <Icon className="w-6 h-6" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={cn(
              "font-semibold text-lg truncate transition-all duration-300",
              completed ? "line-through text-muted-foreground" : "text-foreground"
            )}>
              {habit.name}
            </h3>
          </div>
          {(habit.category || streak !== undefined) && (
            <div className="flex items-center gap-2 mt-1 text-xs font-medium text-muted-foreground">
              {habit.category && (
                <span className="px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10">
                  {habit.category}
                </span>
              )}
              {streak !== undefined && streak > 0 && (
                <span className="flex items-center gap-1 text-orange-500">
                  🔥 {streak} day{streak !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pulse effect for incomplete habits */}
        {!completed && (
          <div className="w-3 h-3 rounded-full relative mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-40" style={{ backgroundColor: habit.color }}></span>
            <span className="relative inline-flex rounded-full h-3 w-3" style={{ backgroundColor: habit.color }}></span>
          </div>
        )}
      </div>
    </motion.div>
  );
}