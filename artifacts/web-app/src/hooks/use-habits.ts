import { useState, useEffect, useCallback } from 'react';
import { db, Habit, Completion } from '../lib/db';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [h, c] = await Promise.all([
        db.getHabits(),
        db.getAllCompletions()
      ]);
      setHabits(h);
      setCompletions(c);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveHabit = async (habit: Habit) => {
    await db.saveHabit(habit);
    await loadData();
  };

  const deleteHabit = async (id: string) => {
    await db.deleteHabit(id);
    await loadData();
  };

  const toggleCompletion = async (habitId: string, date: string) => {
    // optimistic update
    const existing = completions.find(c => c.habitId === habitId && c.date === date);
    if (existing) {
      setCompletions(prev => prev.filter(c => c.id !== existing.id));
    } else {
      const newCompletion: Completion = {
        id: crypto.randomUUID(),
        habitId,
        date,
        completedAt: new Date().toISOString()
      };
      setCompletions(prev => [...prev, newCompletion]);
    }
    
    await db.toggleCompletion(habitId, date);
    // ensure real state matches
    const all = await db.getAllCompletions();
    setCompletions(all);
  };

  const clearAllData = async () => {
    await db.clearAll();
    await loadData();
  };
  
  const importData = async (data: any) => {
    await db.importData(data);
    await loadData();
  };

  return {
    habits,
    completions,
    loading,
    saveHabit,
    deleteHabit,
    toggleCompletion,
    clearAllData,
    importData,
    refresh: loadData
  };
}

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Stats helpers
export function calculateStreak(habitId: string, completions: Completion[], today: string) {
  const habitCompletions = completions.filter(c => c.habitId === habitId).map(c => c.date).sort().reverse();
  if (habitCompletions.length === 0) return { current: 0, max: 0 };

  const datesSet = new Set(habitCompletions);
  let current = 0;
  
  let d = new Date(today);
  // If not completed today, start checking from yesterday
  if (!datesSet.has(today)) {
    d.setDate(d.getDate() - 1);
  }
  
  while (true) {
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (datesSet.has(ds)) {
      current++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }

  // max streak
  let max = 0;
  let tempCurrent = 0;
  let prevDate = null;
  
  const sortedDates = Array.from(datesSet).sort();
  for (const date of sortedDates) {
    const currD = new Date(date);
    if (!prevDate) {
      tempCurrent = 1;
    } else {
      const diff = Math.floor((currD.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 1) {
        tempCurrent++;
      } else {
        tempCurrent = 1;
      }
    }
    if (tempCurrent > max) max = tempCurrent;
    prevDate = currD;
  }

  return { current, max };
}
