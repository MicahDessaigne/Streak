import { useHabits } from '../hooks/use-habits';
import { useToast } from '@/hooks/use-toast';
import { Moon, Sun, Download, Upload, Trash2, Smartphone } from 'lucide-react';
import { db } from '../lib/db';
import { useEffect, useState, useRef } from 'react';

export default function Settings() {
  const { clearAllData, importData, refresh } = useHabits();
  const { toast } = useToast();
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Read theme from localStorage if exists
    const stored = localStorage.getItem('streaks-theme') as any;
    if (stored) {
      setTheme(stored);
      applyTheme(stored);
    } else {
      applyTheme('system');
    }
  }, []);

  const applyTheme = (t: string) => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (t === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(t);
    }
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    localStorage.setItem('streaks-theme', newTheme);
    applyTheme(newTheme);
  };

  const handleExport = async () => {
    try {
      const data = await db.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `streaks-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: 'Export Successful', description: 'Your data has been downloaded.' });
    } catch (e) {
      toast({ title: 'Export Failed', variant: 'destructive' });
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data.habits || !data.completions) throw new Error('Invalid format');
      
      await importData(data);
      toast({ title: 'Import Successful', description: 'Your data has been restored.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (e) {
      toast({ title: 'Import Failed', description: 'The selected file is not a valid backup.', variant: 'destructive' });
    }
  };

  const handleClear = async () => {
    if (confirm('Are you absolutely sure? This will delete all habits and history permanently. This action cannot be undone.')) {
      await clearAllData();
      toast({ title: 'Data Cleared', description: 'All your data has been erased.' });
    }
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      toast({ title: 'Unsupported', description: 'Your browser does not support notifications.', variant: 'destructive' });
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      toast({ title: 'Notifications Enabled', description: 'You will receive reminders.' });
    } else {
      toast({ title: 'Notifications Denied', description: 'Please enable them in your browser settings.', variant: 'destructive' });
    }
  };

  return (
    <div className="pt-6 pb-24 space-y-6">
      <header className="px-2 mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Settings</h1>
        <p className="text-muted-foreground font-medium">Preferences and data management.</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-2">Appearance</h2>
        <div className="glass-panel p-2 flex bg-black/5 dark:bg-white/5">
          <button 
            onClick={() => handleThemeChange('light')}
            className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${theme === 'light' ? 'bg-white text-black shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Sun className="w-4 h-4" /> Light
          </button>
          <button 
            onClick={() => handleThemeChange('dark')}
            className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${theme === 'dark' ? 'bg-black text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Moon className="w-4 h-4" /> Dark
          </button>
          <button 
            onClick={() => handleThemeChange('system')}
            className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${theme === 'system' ? 'bg-primary/20 text-primary shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Smartphone className="w-4 h-4" /> Auto
          </button>
        </div>
      </section>

      <section className="space-y-3 pt-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-2">Data & Backup</h2>
        <div className="glass-panel divide-y divide-white/10 flex flex-col">
          <button onClick={handleExport} className="flex items-center gap-4 p-4 text-left hover:bg-white/5 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold">Export Backup</h3>
              <p className="text-sm text-muted-foreground">Save your data as a JSON file</p>
            </div>
          </button>

          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-4 p-4 text-left hover:bg-white/5 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold">Import Backup</h3>
              <p className="text-sm text-muted-foreground">Restore from a previous backup</p>
            </div>
          </button>
          <input 
            type="file" 
            accept=".json" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleImport}
          />
        </div>
      </section>

      <section className="space-y-3 pt-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-2">Danger Zone</h2>
        <div className="glass-panel p-4 flex items-center justify-between bg-rose-500/5 border-rose-500/20">
          <div>
            <h3 className="font-bold text-rose-500">Delete All Data</h3>
            <p className="text-sm text-rose-500/70">Wipe all habits and history</p>
          </div>
          <button 
            onClick={handleClear}
            className="px-4 py-2 bg-rose-500 text-white rounded-xl font-bold shadow-lg shadow-rose-500/20 hover:scale-105 transition-transform flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" /> Wipe
          </button>
        </div>
      </section>

      <div className="text-center pt-8 text-sm text-muted-foreground font-medium opacity-50">
        Streaks v1.0.0
      </div>
    </div>
  );
}