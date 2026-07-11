import { Link, useLocation } from 'wouter';
import { Home, List, Flame, Calendar as CalendarIcon, BarChart3, Settings } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';

const TABS = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/habits', icon: List, label: 'Habits' },
  { path: '/streaks', icon: Flame, label: 'Streaks' },
  { path: '/calendar', icon: CalendarIcon, label: 'Calendar' },
  { path: '/statistics', icon: BarChart3, label: 'Stats' },
  { path: '/settings', icon: Settings, label: 'Settings' }
];

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Dark mode handled by settings, but we can setup theme class here if needed based on localStorage later.
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex h-[100dvh] w-full flex-col md:flex-row overflow-hidden bg-transparent">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto w-full p-4 min-h-full flex flex-col">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-panel !rounded-none !rounded-t-3xl border-b-0 pb-safe pt-2 px-4 z-50">
        <div className="flex justify-between items-center pb-4 pt-1">
          {TABS.map((tab) => {
            const active = location === tab.path;
            return (
              <Link key={tab.path} href={tab.path} className="relative flex flex-col items-center justify-center w-14 h-12" data-testid={`nav-${tab.label.toLowerCase()}`}>
                <div className={`flex flex-col items-center justify-center w-full h-full rounded-xl transition-all duration-300 ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <tab.icon className={`w-5 h-5 transition-transform duration-300 ${active ? 'scale-110' : ''}`} />
                  <span className={`text-[10px] mt-1 font-medium transition-all duration-300 ${active ? 'opacity-100' : 'opacity-0 h-0 -mt-1'}`}>{tab.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-64 glass-panel m-4 !rounded-3xl border-r z-50 h-[calc(100vh-2rem)]">
        <div className="p-8">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent-foreground flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
              <Flame className="w-5 h-5 text-primary" />
            </div>
            Streaks
          </h1>
        </div>
        <div className="flex-1 px-4 space-y-2">
          {TABS.map((tab) => {
            const active = location === tab.path;
            return (
              <Link key={tab.path} href={tab.path} className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-white/10 dark:hover:bg-white/5 hover:text-foreground'}`} data-testid={`nav-${tab.label.toLowerCase()}`}>
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}