import type { Task, TaskFilters, TaskPriority, TaskRecurrence } from '../types/task';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Returns true if the task has a due_date in the past and is not completed.
 */
export function isTaskOverdue(task: Pick<Task, 'due_date' | 'is_completed'>): boolean {
  if (!task.due_date || task.is_completed) return false;
  return new Date(task.due_date).getTime() < Date.now();
}

/**
 * Returns true if the ISO timestamp falls on the user's local calendar today.
 */
export function isDueToday(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const due = new Date(dueDate);
  const now = new Date();
  return (
    due.getFullYear() === now.getFullYear() &&
    due.getMonth() === now.getMonth() &&
    due.getDate() === now.getDate()
  );
}

/**
 * Returns true if the due date is strictly after today (future day).
 */
export function isDueUpcoming(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const due = new Date(dueDate);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  return due.getTime() > endOfToday.getTime();
}

/**
 * Computes the next due date ISO string when a recurring task is completed.
 */
export function getNextRecurrenceDate(
  currentDueDate: string | null,
  recurrence: TaskRecurrence
): string | null {
  if (recurrence === 'none') return null;
  const base = currentDueDate ? new Date(currentDueDate) : new Date();
  const next = new Date(base);

  if (recurrence === 'daily') {
    next.setDate(next.getDate() + 1);
  } else if (recurrence === 'weekly') {
    next.setDate(next.getDate() + 7);
  } else if (recurrence === 'monthly') {
    next.setMonth(next.getMonth() + 1);
  }

  return next.toISOString();
}

/**
 * Formats an ISO timestamp for display in local date/time.
 */
export function formatDueDate(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const sameYear = date.getFullYear() === now.getFullYear();

  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Converts an ISO timestamp to an `<input type="datetime-local">` value string.
 */
export function toDateTimeLocalValue(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Filters and sorts tasks according to active dashboard controls.
 */
export function filterAndSortTasks(tasks: Task[], filters: TaskFilters): Task[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (query) {
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDesc = (task.description || '').toLowerCase().includes(query);
      const matchesCategory = (task.category || '').toLowerCase().includes(query);
      if (!matchesTitle && !matchesDesc && !matchesCategory) return false;
    }

    if (filters.status === 'pending' && task.is_completed) return false;
    if (filters.status === 'completed' && !task.is_completed) return false;

    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;

    if (filters.category !== 'all') {
      if ((task.category || '').trim() !== filters.category) return false;
    }

    if (filters.dueDate === 'today') {
      if (!isDueToday(task.due_date)) return false;
    } else if (filters.dueDate === 'upcoming') {
      if (!isDueUpcoming(task.due_date)) return false;
    } else if (filters.dueDate === 'overdue') {
      if (!isTaskOverdue(task)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'position') {
      if (a.position !== b.position) return a.position - b.position;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }

    if (filters.sortBy === 'due_date') {
      if (!a.due_date && !b.due_date) {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }

    if (filters.sortBy === 'priority') {
      const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (diff !== 0) return diff;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }

    // Default: created_at newest first
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}
