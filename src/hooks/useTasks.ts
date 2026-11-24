import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabaseClient';
import type { Subtask, Task, TaskInput } from '../types/task';
import { getNextRecurrenceDate } from '../utils/taskHelpers';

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
      row.recurrence === 'monthly'
        ? row.recurrence
        : 'none',
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function useTasks() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const tasksRef = useRef<Task[]>([]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const fetchTasks = useCallback(async () => {
    if (!supabase || !user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('position', { ascending: true })
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      showToast(`Failed to load tasks: ${fetchError.message}`, 'error');
    } else {
      setTasks((data || []).map((row) => normalizeTaskRow(row as Record<string, unknown>)));
    }
    setLoading(false);
  }, [user, showToast]);

  // Initial fetch + Supabase Realtime subscription for instant cross-tab/device sync
  useEffect(() => {
    if (!supabase || !user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    fetchTasks();

    const channel = supabase
      .channel(`tasks-realtime-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = normalizeTaskRow(payload.new as Record<string, unknown>);
            setTasks((prev) => {
              if (prev.some((t) => t.id === incoming.id)) {
                return prev.map((t) => (t.id === incoming.id ? incoming : t));
              }
              return [incoming, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const updated = normalizeTaskRow(payload.new as Record<string, unknown>);
            setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
          } else if (payload.eventType === 'DELETE') {
            const deletedId = String((payload.old as Record<string, unknown>).id ?? '');
            if (deletedId) {
              setTasks((prev) => prev.filter((t) => t.id !== deletedId));
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [user, fetchTasks]);

  const addTask = useCallback(
    async (input: TaskInput): Promise<Task | null> => {
      if (!supabase || !user) return null;

      const minPosition = tasksRef.current.reduce(
        (min, item) => (item.position < min ? item.position : min),
        0
      );

      const payload = {
        user_id: user.id,
        title: input.title.trim(),
        description: input.description?.trim() || null,
        priority: input.priority,
        category: input.category?.trim() || null,
        due_date: input.due_date || null,
        is_completed: input.is_completed ?? false,
        position: minPosition - 1,
        subtasks: input.subtasks ?? [],
        recurrence: input.recurrence ?? 'none',
      };

      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert(payload)
        .select('*')
        .single();

      if (insertError) {
        showToast(`Could not create task: ${insertError.message}`, 'error');
        return null;
      }

      const created = normalizeTaskRow(data as Record<string, unknown>);
      setTasks((prev) => {
        if (prev.some((t) => t.id === created.id)) return prev;
        return [created, ...prev];
      });
      showToast('Task created', 'success');
      return created;
    },
    [user, showToast]
  );

  const updateTask = useCallback(
    async (taskId: string, updates: Partial<TaskInput>): Promise<boolean> => {
      if (!supabase || !user) return false;

      const cleanUpdates: Record<string, unknown> = {};
      if (updates.title !== undefined) cleanUpdates.title = updates.title.trim();
      if (updates.description !== undefined) {
        cleanUpdates.description = updates.description?.trim() || null;
      }
      if (updates.priority !== undefined) cleanUpdates.priority = updates.priority;
      if (updates.category !== undefined) {
        cleanUpdates.category = updates.category?.trim() || null;
      }
      if (updates.due_date !== undefined) cleanUpdates.due_date = updates.due_date || null;
      if (updates.is_completed !== undefined) cleanUpdates.is_completed = updates.is_completed;
      if (updates.subtasks !== undefined) cleanUpdates.subtasks = updates.subtasks;
      if (updates.recurrence !== undefined) cleanUpdates.recurrence = updates.recurrence;

      const { data, error: updateError } = await supabase
        .from('tasks')
        .update(cleanUpdates)
        .eq('id', taskId)
        .eq('user_id', user.id)
        .select('*')
        .single();

      if (updateError) {
        showToast(`Could not update task: ${updateError.message}`, 'error');
        return false;
      }

      const updated = normalizeTaskRow(data as Record<string, unknown>);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      showToast('Task updated', 'success');
      return true;
    },
    [user, showToast]
  );

  const deleteTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      if (!supabase || !user) return false;

      const previousTasks = tasksRef.current;
      // Optimistic removal
      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (deleteError) {
        // Rollback on failure
        setTasks(previousTasks);
        showToast(`Could not delete task: ${deleteError.message}`, 'error');
        return false;
      }

      showToast('Task deleted', 'success');
      return true;
    },
    [user, showToast]
  );

  const toggleTaskCompletion = useCallback(
    async (task: Task): Promise<void> => {
      if (!supabase || !user) return;

      const nextCompleted = !task.is_completed;
      const previousTasks = tasksRef.current;

      // Optimistic UI update
      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? { ...item, is_completed: nextCompleted } : item
        )
      );

      const { data, error: toggleError } = await supabase
        .from('tasks')
        .update({ is_completed: nextCompleted })
        .eq('id', task.id)
        .eq('user_id', user.id)
        .select('*')
        .single();

      if (toggleError) {
        setTasks(previousTasks);
        showToast(`Could not update task status: ${toggleError.message}`, 'error');
        return;
      }

      const updated = normalizeTaskRow(data as Record<string, unknown>);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));

      // Bonus: Spawn the next occurrence when completing a recurring task
      if (nextCompleted && task.recurrence !== 'none') {
        const nextDueDate = getNextRecurrenceDate(task.due_date, task.recurrence);
        const resetSubtasks = task.subtasks.map((st) => ({
          ...st,
          is_completed: false,
        }));

        const { data: nextTaskData, error: recurError } = await supabase
          .from('tasks')
          .insert({
            user_id: user.id,
            title: task.title,
            description: task.description,
            priority: task.priority,
            category: task.category,
            due_date: nextDueDate,
            is_completed: false,
            position: task.position,
            subtasks: resetSubtasks,
            recurrence: task.recurrence,
          })
          .select('*')
          .single();

        if (!recurError && nextTaskData) {
          const nextTask = normalizeTaskRow(nextTaskData as Record<string, unknown>);
          setTasks((prev) => {
            if (prev.some((t) => t.id === nextTask.id)) return prev;
            return [nextTask, ...prev];
          });
          showToast(`Completed. Next ${task.recurrence} occurrence scheduled.`, 'success');
          return;
        }
      }

      showToast(
        nextCompleted ? 'Task marked complete' : 'Task marked pending',
        'success'
      );
    },
    [user, showToast]
  );

  const toggleSubtask = useCallback(
    async (task: Task, subtaskId: string): Promise<void> => {
      if (!supabase || !user) return;

      const previousTasks = tasksRef.current;
      const updatedSubtasks = task.subtasks.map((st) =>
        st.id === subtaskId ? { ...st, is_completed: !st.is_completed } : st
      );

      // Optimistic update
      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? { ...item, subtasks: updatedSubtasks } : item
        )
      );

      const { error: subError } = await supabase
        .from('tasks')
        .update({ subtasks: updatedSubtasks })
        .eq('id', task.id)
        .eq('user_id', user.id);

      if (subError) {
        setTasks(previousTasks);
        showToast(`Could not update subtask: ${subError.message}`, 'error');
      }
    },
    [user, showToast]
  );

  const reorderTasks = useCallback(
    async (orderedSubset: Task[]): Promise<void> => {
      if (!supabase || !user || orderedSubset.length === 0) return;

      const previousTasks = tasksRef.current;
      const positionUpdates = orderedSubset.map((item, idx) => ({
        id: item.id,
        position: idx,
      }));
      const posMap = new Map(positionUpdates.map((p) => [p.id, p.position]));

      // Optimistic update
      setTasks((prev) =>
        prev
          .map((t) => (posMap.has(t.id) ? { ...t, position: posMap.get(t.id)! } : t))
          .sort((a, b) => a.position - b.position)
      );

      const results = await Promise.all(
        positionUpdates.map((item) =>
          supabase!
            .from('tasks')
            .update({ position: item.position })
            .eq('id', item.id)
            .eq('user_id', user.id)
        )
      );

      const failed = results.find((res) => res.error);
      if (failed?.error) {
        setTasks(previousTasks);
        showToast(`Failed to save task order: ${failed.error.message}`, 'error');
      }
    },
    [user, showToast]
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
