import { motion, AnimatePresence } from 'framer-motion';
import { Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getTodayDateString } from '../hooks/use-habits';

const STORAGE_KEY = 'streaks_last_opened_date';

export function DayResetBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
  const today = getTodayDateString();
  const last = localStorage.getItem(STORAGE_KEY);

  let t: ReturnType<typeof setTimeout> | undefined;

  if (last && last !== today) {
    setVisible(true);
    t = setTimeout(() => setVisible(false), 4500);
  }

  localStorage.setItem(STORAGE_KEY, today);

  return () => {
    if (t !== undefined) {
      clearTimeout(t);
    }
  };
}, []);

  // When banner is shown, also update the stored date
  useEffect(() => {
  if (visible) {
    localStorage.setItem(STORAGE_KEY, getTodayDateString());
  }

  return undefined;
}, [visible]);
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="day-reset"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl"
          style={{
            backdropFilter: 'blur(24px)',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 8px 32px rgba(0,0,0,0.2)',
          }}
        >
          <Sun className="w-4 h-4 text-yellow-400 shrink-0" />
          <p className="text-sm font-semibold text-white whitespace-nowrap">
            A new day. Keep the streak alive.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
