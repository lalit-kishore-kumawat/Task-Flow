import { Bell, BellOff, LogOut, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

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
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    const { error } = await signOut();
    setSigningOut(false);
    if (error) {
      showToast(`Sign out failed: ${error}`, 'error');
      return;
    }
    showToast('Signed out', 'info');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          Taskflow
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {user?.email && (
            <span
              title={user.email}
              className="hidden sm:inline-block text-sm text-slate-600 dark:text-slate-300 truncate max-w-[220px]"
            >
              {user.email}
            </span>
          )}

          {user && notificationsSupported && onToggleNotifications && (
            <button
              type="button"
              onClick={onToggleNotifications}
              aria-label={
                notificationsEnabled
                  ? 'Pause due-task notifications'
                  : 'Enable due-task notifications'
              }
              title={
                notificationsEnabled
                  ? 'Due-task reminders active'
                  : 'Enable due-task reminders'
              }
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 ${
                notificationsEnabled
                  ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {notificationsEnabled ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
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

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>{signingOut ? 'Signing out...' : 'Log out'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
