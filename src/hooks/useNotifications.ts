import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';
import type { Task } from '../types/task';

export function useNotifications(tasks: Task[]) {
  const { showToast } = useToast();
  const isSupported = typeof window !== 'undefined' && 'Notification' in window;

  const [permission, setPermission] = useState<NotificationPermission>(() =>
    isSupported ? Notification.permission : 'denied'
  );
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('taskflow-notifications') === 'true';
  });

  const notifiedIdsRef = useRef<Set<string>>(new Set());

  const toggleNotifications = useCallback(async () => {
    if (!isSupported) {
      showToast('Browser notifications are not supported in this browser.', 'error');
      return;
    }

    if (enabled) {
      setEnabled(false);
      window.localStorage.setItem('taskflow-notifications', 'false');
      showToast('Due-task reminders paused', 'info');
      return;
    }

    let currentPerm = Notification.permission;
    if (currentPerm === 'default') {
      currentPerm = await Notification.requestPermission();
      setPermission(currentPerm);
    }

    if (currentPerm === 'granted') {
      setEnabled(true);
      window.localStorage.setItem('taskflow-notifications', 'true');
      showToast('Due-task browser reminders enabled', 'success');
    } else {
      showToast('Notification permission was blocked by browser settings.', 'error');
    }
  }, [enabled, isSupported, showToast]);

  useEffect(() => {
    if (!isSupported || !enabled || permission !== 'granted') return;

    const checkDueTasks = () => {
      const now = Date.now();
      const fifteenMins = 15 * 60 * 1000;

      for (const task of tasks) {
        if (task.is_completed || !task.due_date) continue;
        if (notifiedIdsRef.current.has(task.id)) continue;

        const dueMs = new Date(task.due_date).getTime();
        const diff = dueMs - now;

        // Notify if due within 15 minutes or overdue within the last 24 hours
        if (diff <= fifteenMins && diff >= -24 * 60 * 60 * 1000) {
          notifiedIdsRef.current.add(task.id);
          const statusLabel = diff < 0 ? 'Overdue task' : 'Task due soon';
          try {
            new Notification(statusLabel, {
              body: task.title,
              tag: `taskflow-${task.id}`,
            });
          } catch {
            // Ignore notification errors in restricted contexts
          }
        }
      }
    };

    checkDueTasks();
    const timer = window.setInterval(checkDueTasks, 60_000);
    return () => window.clearInterval(timer);
  }, [tasks, enabled, permission, isSupported]);

  return {
    isSupported,
    permission,
    notificationsEnabled: enabled && permission === 'granted',
    toggleNotifications,
  };
}
