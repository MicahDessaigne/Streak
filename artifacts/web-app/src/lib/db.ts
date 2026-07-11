import { openDB, DBSchema, IDBPDatabase } from 'idb';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  type: 'good' | 'bad';
  category: string;
  color: string;
  icon: string;
  order: number;
  createdAt: string;
}

export interface Completion {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
}

interface StreaksDB extends DBSchema {
  habits: {
    key: string;
    value: Habit;
  };
  completions: {
    key: string;
    value: Completion;
    indexes: {
      'by-habitId': string;
      'by-date': string;
      'by-habit-date': [string, string];
    };
  };
}

let dbPromise: Promise<IDBPDatabase<StreaksDB>>;

export function initDB() {
  if (!dbPromise) {
    dbPromise = openDB<StreaksDB>('streaks-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('habits')) {
          db.createObjectStore('habits', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('completions')) {
          const completionStore = db.createObjectStore('completions', { keyPath: 'id' });
          completionStore.createIndex('by-habitId', 'habitId');
          completionStore.createIndex('by-date', 'date');
          completionStore.createIndex('by-habit-date', ['habitId', 'date']);
        }
      },
    });
  }
  return dbPromise;
}

export const db = {
  async getHabits() {
    const database = await initDB();
    const habits = await database.getAll('habits');
    return habits.sort((a, b) => a.order - b.order);
  },
  
  async getHabit(id: string) {
    const database = await initDB();
    return database.get('habits', id);
  },
  
  async saveHabit(habit: Habit) {
    const database = await initDB();
    await database.put('habits', habit);
  },
  
  async deleteHabit(id: string) {
    const database = await initDB();
    await database.delete('habits', id);
    // also delete related completions
    const tx = database.transaction('completions', 'readwrite');
    const index = tx.store.index('by-habitId');
    let cursor = await index.openCursor(id);
    while (cursor) {
      await cursor.delete();
      cursor = await cursor.continue();
    }
    await tx.done;
  },

  async getCompletionsByDate(date: string) {
    const database = await initDB();
    return database.getAllFromIndex('completions', 'by-date', date);
  },

  async getCompletionsByHabit(habitId: string) {
    const database = await initDB();
    return database.getAllFromIndex('completions', 'by-habitId', habitId);
  },

  async getAllCompletions() {
    const database = await initDB();
    return database.getAll('completions');
  },

  async toggleCompletion(habitId: string, date: string) {
    const database = await initDB();
    const existing = await database.getFromIndex('completions', 'by-habit-date', [habitId, date]);
    if (existing) {
      await database.delete('completions', existing.id);
      return false; // uncompleted
    } else {
      await database.put('completions', {
        id: crypto.randomUUID(),
        habitId,
        date,
        completedAt: new Date().toISOString()
      });
      return true; // completed
    }
  },
  
  async exportData() {
    const database = await initDB();
    const habits = await database.getAll('habits');
    const completions = await database.getAll('completions');
    return { habits, completions };
  },
  
  async importData(data: { habits: Habit[]; completions: Completion[] }) {
    const database = await initDB();
    const tx = database.transaction(['habits', 'completions'], 'readwrite');
    await tx.objectStore('habits').clear();
    await tx.objectStore('completions').clear();
    for (const h of data.habits) await tx.objectStore('habits').put(h);
    for (const c of data.completions) await tx.objectStore('completions').put(c);
    await tx.done;
  },

  async clearAll() {
    const database = await initDB();
    const tx = database.transaction(['habits', 'completions'], 'readwrite');
    await tx.objectStore('habits').clear();
    await tx.objectStore('completions').clear();
    await tx.done;
  }
};
