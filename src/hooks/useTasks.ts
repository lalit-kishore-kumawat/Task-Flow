import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';
import type { Subtask, Task, TaskInput } from '../types/task';
import { getNextRecurrenceDate } from '../utils/taskHelpers';

const STORAGE_KEY = 'taskflow:tasks';

function normalizeTaskRow(row: Record<string, unknown>): Task {
  const rawSubtasks = Array.isArray(row.subtasks) ? row.subtasks : [];
  const subtasks: Subtask[] = rawSubtasks
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      id: String(item.id ?? ''),
      title: String(item.title ?? ''),
      is_completed: Boolean(item.is_completed),
    }))
    .filter((item) => item.id && item.title);

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    title: String(row.title ?? ''),
    description: typeof row.description === 'string' ? row.description : null,
    priority:
      row.priority === 'low' || row.priority === 'high' || row.priority === 'medium'
        ? row.priority
        : 'medium',
    category: typeof row.category === 'string' ? row.category : null,
    due_date: typeof row.due_date === 'string' ? row.due_date : null,
    is_completed: Boolean(row.is_completed),
    position: typeof row.position === 'number' ? row.position : 0,
    subtasks,
    recurrence:
      row.recurrence === 'daily' ||
      row.recurrence === 'weekly' ||
      row.recurrence === 'monthly' ||
      row.recurrence === 'none'
        ? row.recurrence
        : 'none',
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

function loadStoredTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => normalizeTaskRow(item))
      .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
  } catch {
    return [];
  }
}

function persistTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // localStorage may be unavailable or full; tasks still work in memory.
  }
}

export function useTasks() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const tasksRef = useRef<Task[]>([]);

  const applyTasks = useCallback((next: Task[]) => {
    tasksRef.current = next;
    setTasks(next);
    persistTasks(next);
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      applyTasks(loadStoredTasks());
    } catch (err) {
      console.error('Failed to load tasks from localStorage', err);
      setError('Failed to load tasks');
      showToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [applyTasks, showToast]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const stored = loadStoredTasks();
        tasksRef.current = stored;
        setTasks(stored);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addTask = useCallback(
    async (input: TaskInput): Promise<Task | null> => {
      try {
        const now = new Date().toISOString();
        const current = tasksRef.current;
        const minPosition =
          current.length > 0 ? Math.min(...current.map((task) => task.position)) : 0;
        const created: Task = {
          id: crypto.randomUUID(),
          user_id: 'local',
          title: input.title.trim(),
          description: input.description?.trim() ? input.description.trim() : null,
          priority: input.priority ?? 'medium',
          category: input.category?.trim() ? input.category.trim() : null,
          due_date: input.due_date ?? null,
          is_completed: input.is_completed ?? false,
          position: minPosition - 1,
          subtasks: input.subtasks ?? [],
          recurrence: input.recurrence ?? 'none',
          created_at: now,
          updated_at: now,
        };
        applyTasks([created, ...current]);
        showToast('Task created', 'success');
        return created;
      } catch (err) {
        console.error('Failed to create task', err);
        showToast('Failed to create task', 'error');
        return null;
      }
    },
    [applyTasks, showToast],
  );

  const updateTask = useCallback(
    async (taskId: string, updates: Partial<TaskInput>): Promise<boolean> => {
      try {
        const now = new Date().toISOString();
        applyTasks(
          tasksRef.current.map((task) =>
            task.id === taskId ? { ...task, ...updates, updated_at: now } : task,
          ),
        );
        showToast('Task updated', 'success');
        return true;
      } catch (err) {
        console.error('Failed to update task', err);
        showToast('Failed to update task', 'error');
        return false;
      }
    },
    [applyTasks, showToast],
  );

  const deleteTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      try {
        applyTasks(tasksRef.current.filter((task) => task.id !== taskId));
        showToast('Task deleted', 'success');
        return true;
      } catch (err) {
        console.error('Failed to delete task', err);
        showToast('Failed to delete task', 'error');
        return false;
      }
    },
    [applyTasks, showToast],
  );

  const toggleTaskCompletion = useCallback(
    async (task: Task): Promise<void> => {
      try {
        const nextIsCompleted = !task.is_completed;
        const now = new Date().toISOString();
        let next = tasksRef.current.map((item) =>
          item.id === task.id ? { ...item, is_completed: nextIsCompleted, updated_at: now } : item,
        );
        if (nextIsCompleted) {
          if (task.recurrence !== 'none') {
            const nextDueDate = getNextRecurrenceDate(task.due_date, task.recurrence);
            const nextTask: Task = {
              ...task,
              id: crypto.randomUUID(),
              due_date: nextDueDate,
              is_completed: false,
              subtasks: task.subtasks.map((subtask) => ({ ...subtask, is_completed: false })),
              created_at: now,
              updated_at: now,
            };
            next = [nextTask, ...next];
            showToast(`Completed. Next ${task.recurrence} occurrence scheduled.`, 'success');
          } else {
            showToast('Task marked complete', 'success');
          }
        } else {
          showToast('Task marked pending', 'success');
        }
        applyTasks(next);
      } catch (err) {
        console.error('Failed to update task', err);
        showToast('Failed to update task', 'error');
      }
    },
    [applyTasks, showToast],
  );

  const toggleSubtask = useCallback(
    async (task: Task, subtaskId: string): Promise<void> => {
      try {
        const now = new Date().toISOString();
        applyTasks(
          tasksRef.current.map((item) =>
            item.id === task.id
              ? {
                  ...item,
                  subtasks: item.subtasks.map((subtask) =>
                    subtask.id === subtaskId
                      ? { ...subtask, is_completed: !subtask.is_completed }
                      : subtask,
                  ),
                  updated_at: now,
                }
              : item,
          ),
        );
      } catch (err) {
        console.error('Failed to update subtask', err);
        showToast('Failed to update subtask', 'error');
      }
    },
    [applyTasks, showToast],
  );

  const reorderTasks = useCallback(
    async (orderedSubset: Task[]): Promise<void> => {
      try {
        const orderedIds = new Set(orderedSubset.map((task) => task.id));
        const remaining = tasksRef.current
          .filter((task) => !orderedIds.has(task.id))
          .sort((a, b) => a.position - b.position);
        const reordered = orderedSubset.map((task, index) => ({ ...task, position: index }));
        const rest = remaining.map((task, index) => ({
          ...task,
          position: orderedSubset.length + index,
        }));
        applyTasks([...reordered, ...rest]);
      } catch (err) {
        console.error('Failed to reorder tasks', err);
        showToast('Failed to reorder tasks', 'error');
      }
    },
    [applyTasks, showToast],
  );

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    toggleSubtask,
    reorderTasks,
  };
}
