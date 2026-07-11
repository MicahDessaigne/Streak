import { useState } from 'react';
import { useHabits, getTodayDateString } from '../hooks/use-habits';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getIconComponent } from '../lib/icons';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

export default function Calendar() {
  const { habits, completions } = useHabits();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  // Calculate day completion status
  const getDayStatus = (date: Date) => {
    if (habits.length === 0) return 'empty';
    
    const dateStr = format(date, 'yyyy-MM-dd');
    const todayStr = getTodayDateString();
    
    // Don't show status for future dates
    if (dateStr > todayStr) return 'empty';

    const dayCompletions = completions.filter(c => c.date === dateStr);
    const completedCount = dayCompletions.length;
    
    if (completedCount === 0) return 'none';
    if (completedCount === habits.length) return 'all';
    return 'partial';
  };

  const getDayColor = (status: string) => {
    switch (status) {
      case 'all': return 'bg-emerald-500 text-white shadow-emerald-500/50 shadow-lg scale-105';
      case 'partial': return 'bg-emerald-500/40 text-emerald-900 dark:text-emerald-100 border border-emerald-500/30';
      case 'none': return 'bg-rose-500/10 text-rose-900 dark:text-rose-200 border border-rose-500/20';
      default: return 'bg-white/5 border border-white/10 hover:bg-white/10 text-foreground';
    }
  };

  const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const selectedDayCompletions = completions.filter(c => c.date === selectedDateStr);

  return (
    <div className="pt-6 pb-24 space-y-6">
      <header className="px-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">Calendar</h1>
        <p className="text-muted-foreground font-medium">Your historical progress.</p>
      </header>

      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-8">
          <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold">{format(currentMonth, 'MMMM yyyy')}</h2>
          <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-muted-foreground uppercase tracking-wider">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Empty cells for start of month */}
          {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          
          {days.map((day, i) => {
            const status = getDayStatus(day);
            const isToday = isSameDay(day, new Date());
            
            return (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.01 }}
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`aspect-square rounded-xl flex items-center justify-center font-medium text-sm transition-all duration-300
                  ${getDayColor(status)}
                  ${isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
                `}
              >
                {format(day, 'd')}
              </motion.button>
            );
          })}
        </div>
        
        <div className="mt-8 flex justify-center gap-6 text-sm font-medium text-muted-foreground">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" /> Perfect</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500/40" /> Partial</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500/10 border border-rose-500/20" /> Missed</div>
        </div>
      </div>

      <Dialog open={!!selectedDate} onOpenChange={(o) => !o && setSelectedDate(null)}>
        <DialogContent className="sm:max-w-[400px] glass-panel border-0 bg-background/80">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {selectedDate && format(selectedDate, 'MMMM d, yyyy')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
            {habits.length === 0 ? (
              <p className="text-muted-foreground text-center">No habits created yet.</p>
            ) : (
              habits.map(habit => {
                const isCompleted = selectedDayCompletions.some(c => c.habitId === habit.id);
                const Icon = getIconComponent(habit.icon);
                
                return (
                  <div key={habit.id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
                    <div 
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${isCompleted ? 'text-white' : 'text-muted-foreground'}`}
                      style={{ backgroundColor: isCompleted ? habit.color : `${habit.color}20` }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`flex-1 font-medium ${isCompleted ? 'text-foreground' : 'text-muted-foreground line-through opacity-50'}`}>
                      {habit.name}
                    </span>
                    {isCompleted ? (
                      <span className="text-emerald-500 font-bold text-sm">Done</span>
                    ) : (
                      <span className="text-muted-foreground font-bold text-sm">Missed</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}