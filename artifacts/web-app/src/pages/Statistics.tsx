import { useHabits, getTodayDateString } from '../hooks/use-habits';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';

export default function Statistics() {
  const { habits, completions } = useHabits();
  
  if (habits.length === 0) {
    return (
      <div className="pt-6 pb-24 space-y-6">
        <header className="px-2">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Statistics</h1>
          <p className="text-muted-foreground font-medium">Add some habits to see your stats.</p>
        </header>
      </div>
    );
  }

  const today = new Date();
  const last7Days = eachDayOfInterval({
    start: subDays(today, 6),
    end: today
  });

  const chartData = last7Days.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const dayCompletions = completions.filter(c => c.date === dateStr);
    const percent = Math.round((dayCompletions.length / habits.length) * 100);
    return {
      name: format(day, 'EEE'),
      date: format(day, 'MMM d'),
      percent,
      completed: dayCompletions.length,
      total: habits.length
    };
  });

  const totalCompletions = completions.length;
  const goodHabits = habits.filter(h => h.type === 'good').length;
  const badHabits = habits.filter(h => h.type === 'bad').length;
  
  // Best day logic
  let bestDay = chartData[0];
  chartData.forEach(d => {
    if (d.percent > bestDay.percent) bestDay = d;
  });

  return (
    <div className="pt-6 pb-24 space-y-6">
      <header className="px-2">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Statistics</h1>
        <p className="text-muted-foreground font-medium">Your performance in numbers.</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel p-6 flex flex-col justify-center">
          <span className="text-4xl font-bold font-mono mb-1 text-primary">{totalCompletions}</span>
          <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total Completions</span>
        </div>
        <div className="glass-panel p-6 flex flex-col justify-center">
          <span className="text-4xl font-bold font-mono mb-1 text-emerald-500">{bestDay.percent}%</span>
          <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Best Day ({bestDay.name})</span>
        </div>
      </div>

      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold mb-6">Last 7 Days</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12, fontWeight: 600 }}
                dy={10}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12, fontWeight: 600 }}
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="glass-card p-3 border-none bg-background/90 text-foreground">
                        <p className="font-bold mb-1">{data.date}</p>
                        <p className="text-primary font-bold">{data.percent}% Completed</p>
                        <p className="text-xs text-muted-foreground mt-1">{data.completed} of {data.total} habits</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="percent" radius={[6, 6, 6, 6]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.percent === 100 ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.5)'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel p-6 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg">Habit Split</h3>
          <p className="text-sm text-muted-foreground">Good vs Habits to Quit</p>
        </div>
        <div className="flex gap-4 font-mono font-bold text-xl">
          <div className="text-emerald-500">{goodHabits} <span className="text-sm">🌱</span></div>
          <div className="text-rose-500">{badHabits} <span className="text-sm">🚫</span></div>
        </div>
      </div>
    </div>
  );
}