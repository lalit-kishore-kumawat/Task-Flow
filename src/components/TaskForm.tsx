import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Subtask, Task, TaskInput, TaskPriority, TaskRecurrence } from '../types/task';
import { toDateTimeLocalValue } from '../utils/taskHelpers';

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Task title is required')
    .max(200, 'Title must be under 200 characters'),
  description: z
    .string()
    .max(2000, 'Description must be under 2000 characters'),
  priority: z.enum(['low', 'medium', 'high']),
  category: z
    .string()
    .max(50, 'Category must be under 50 characters'),
  due_date: z.string(),
  recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']),
});

type TaskFormSchema = z.infer<typeof taskSchema>;

interface TaskFormProps {
  isOpen: boolean;
  editingTask: Task | null;
  existingCategories: string[];
  onClose: () => void;
  onSubmit: (values: TaskInput) => Promise<boolean>;
}

export function TaskForm({
  isOpen,
  editingTask,
  existingCategories,
  onClose,
  onSubmit,
}: TaskFormProps) {
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormSchema>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      category: '',
      due_date: '',
      recurrence: 'none',
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      reset({
        title: editingTask.title,
        description: editingTask.description || '',
        priority: editingTask.priority,
        category: editingTask.category || '',
        due_date: toDateTimeLocalValue(editingTask.due_date),
        recurrence: editingTask.recurrence,
      });
      setSubtasks(editingTask.subtasks || []);
    } else {
      reset({
        title: '',
        description: '',
        priority: 'medium',
        category: '',
        due_date: '',
        recurrence: 'none',
      });
      setSubtasks([]);
    }
    setNewSubtaskTitle('');
  }, [isOpen, editingTask, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setSubtasks((prev) => [...prev, { id, title: trimmed, is_completed: false }]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleFormSubmit = async (data: TaskFormSchema) => {
    setSubmitting(true);
    const dueIso = data.due_date ? new Date(data.due_date).toISOString() : null;

    const ok = await onSubmit({
      title: data.title,
      description: data.description || null,
      priority: data.priority as TaskPriority,
      category: data.category || null,
      due_date: dueIso,
      recurrence: data.recurrence as TaskRecurrence,
      subtasks,
    });

    setSubmitting(false);
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="task-form-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {editingTask ? 'Edit task' : 'Create new task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="p-5 space-y-4 overflow-y-auto"
          noValidate
        >
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Title <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              placeholder="e.g., Finalize Q4 product roadmap"
              {...register('title')}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              placeholder="Optional notes, context, or links..."
              {...register('description')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none resize-y"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Priority & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-priority"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority"
                {...register('priority')}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Category / Tag
              </label>
              <input
                id="task-category"
                type="text"
                list="category-suggestions"
                placeholder="e.g., Work, Personal, Finance"
                {...register('category')}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <datalist id="category-suggestions">
                {existingCategories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Due date & Recurrence */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-due-date"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Due date & time
              </label>
              <input
                id="task-due-date"
                type="datetime-local"
                {...register('due_date')}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="task-recurrence"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Repeat
              </label>
              <select
                id="task-recurrence"
                {...register('recurrence')}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          {/* Subtasks builder */}
          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Subtasks
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Add a step..."
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="inline-flex items-center gap-1 px-3 h-9 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {subtasks.length > 0 && (
              <ul className="mt-2.5 divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {subtasks.map((st) => (
                  <li
                    key={st.id}
                    className="px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/60 text-sm"
                  >
                    <span
                      className={`truncate ${
                        st.is_completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {st.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      aria-label={`Remove subtask ${st.title}`}
                      className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {submitting
                ? 'Saving...'
                : editingTask
                ? 'Save changes'
                : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
