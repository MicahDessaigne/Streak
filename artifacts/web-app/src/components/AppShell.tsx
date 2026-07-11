import { Link, useLocation } from 'wouter';
import { Home, List, Flame, Calendar as CalendarIcon, BarChart3, Settings } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';

// Mobile bottom nav: 5 core tabs (Habits accessible via FAB or desktop sidebar)
const MOBILE_TABS = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/streaks', icon: Flame, label: 'Streaks' },
  { path: '/calendar', icon: CalendarIcon, label: 'Calendar' },
  { path: '/statistics', icon: BarChart3, label: 'Stats' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

// Desktop sidebar includes Habits too
const DESKTOP_TABS = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/habits', icon: List, label: 'Habits' },
  { path: '/streaks', icon: Flame, label: 'Streaks' },
  { path: '/calendar', icon: CalendarIcon, label: 'Calendar' },
  { path: '/statistics', icon: BarChart3, label: 'Stats' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex h-[100dvh] w-full flex-col md:flex-row overflow-hidden bg-transparent">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto w-full p-4 min-h-full flex flex-col">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Bar — frosted glass, Apple style */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 pb-safe"
        style={{
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          background: 'rgba(255,255,255,0.08)',
          borderTop: '1px solid rgba(255,255,255,0.12)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 -4px 24px rgba(0,0,0,0.12)',
        }}
      >
        {/* Top highlight line */}
        <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)' }} />
        <div className="flex justify-around items-center px-2 py-3 pb-5">
          {MOBILE_TABS.map((tab) => {
            const active = location === tab.path;
            return (
              <Link
                key={tab.path}
                href={tab.path}
                className="flex flex-col items-center justify-center w-14 gap-0.5"
                data-testid={`nav-${tab.label.toLowerCase()}`}
              >
                <div className={`p-2 rounded-2xl transition-all duration-200 ${active ? 'bg-primary/15' : ''}`}>
                  <tab.icon
                    className={`w-5 h-5 transition-all duration-200 ${active ? 'text-primary scale-110' : 'text-muted-foreground'}`}
                    strokeWidth={active ? 2.5 : 1.8}
                  />
                </div>
                <span className={`text-[10px] font-medium transition-all duration-200 ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <nav
        className="hidden md:flex flex-col w-64 m-4 rounded-3xl h-[calc(100vh-2rem)] z-50"
        style={{
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 32px rgba(0,0,0,0.1)',
        }}
      >
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
              <Flame className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground">Streaks</span>
          </div>
        </div>
        <div className="flex-1 px-3 space-y-1">
          {DESKTOP_TABS.map((tab) => {
            const active = location === tab.path;
            return (
              <Link
                key={tab.path}
                href={tab.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                  active
                    ? 'bg-primary/12 text-primary font-semibold'
                    : 'text-muted-foreground hover:bg-white/8 hover:text-foreground'
                }`}
                data-testid={`nav-${tab.label.toLowerCase()}`}
              >
                <tab.icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.8} />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
