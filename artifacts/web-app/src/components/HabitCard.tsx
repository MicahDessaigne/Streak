import { motion, AnimatePresence } from 'framer-motion';
import { Check, Flame } from 'lucide-react';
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

function triggerHaptic() {
  if ('vibrate' in navigator) {
    navigator.vibrate(10);
  }
}

export function HabitCard({ habit, completed, onToggle, onClick, streak }: HabitCardProps) {
  const Icon = getIconComponent(habit.icon);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic();
    onToggle();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileTap={{ scale: 0.985 }}
      className={cn(
        'relative overflow-hidden cursor-pointer rounded-2xl border-l-4 transition-all duration-300',
        completed ? 'opacity-70' : ''
      )}
      style={{
        borderLeftColor: habit.color,
        background: completed
          ? `linear-gradient(135deg, ${habit.color}18, ${habit.color}08)`
          : 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid rgba(255,255,255,0.12)`,
        borderLeft: `4px solid ${habit.color}`,
        boxShadow: '0 2px 16px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.1)',
      }}
      onClick={onClick}
    >
      {/* Subtle top highlight for glass feel */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}
      />

      <div className="relative flex items-center p-4 gap-4">
        {/* Completion button */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
          style={{
            backgroundColor: completed ? habit.color : `${habit.color}22`,
            color: completed ? '#fff' : habit.color,
          }}
          onClick={handleToggle}
          data-testid={`toggle-habit-${habit.id}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {completed ? (
              <motion.div
                key="check"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                <Check className="w-5 h-5" strokeWidth={3} />
              </motion.div>
            ) : (
              <motion.div
                key="icon"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <Icon className="w-5 h-5" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Name + meta */}
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              'font-semibold text-base truncate transition-all duration-300',
              completed ? 'line-through text-muted-foreground' : 'text-foreground'
            )}
          >
            {habit.name}
          </h3>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {habit.category && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-muted-foreground">
                {habit.category}
              </span>
            )}
            {streak !== undefined && streak > 0 && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-0.5 text-[11px] font-semibold text-orange-400"
              >
                <Flame className="w-3 h-3" />
                {streak} day{streak !== 1 ? 's' : ''}
              </motion.span>
            )}
          </div>
        </div>

        {/* Pulse dot for incomplete */}
        {!completed && (
          <div className="relative w-2.5 h-2.5 mr-1 shrink-0">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-50"
              style={{ backgroundColor: habit.color }}
            />
            <span
              className="relative inline-flex rounded-full h-2.5 w-2.5"
              style={{ backgroundColor: habit.color }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
