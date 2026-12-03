import { Bell, BellOff, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  notificationsSupported?: boolean;
  notificationsEnabled?: boolean;
  onToggleNotifications?: () => void;
}

export function Navbar({
  isDark,
  onToggleTheme,
  notificationsSupported = false,
  notificationsEnabled = false,
  onToggleNotifications,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          Task Flow
        </Link>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {notificationsSupported && onToggleNotifications && (
            <button
              type="button"
              onClick={onToggleNotifications}
              aria-label={notificationsEnabled ? 'Turn off due date notifications' : 'Turn on due date notifications'}
              title={notificationsEnabled ? 'Notifications on' : 'Notifications off'}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 ${
                notificationsEnabled
                  ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
