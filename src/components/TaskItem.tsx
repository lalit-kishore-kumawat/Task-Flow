import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Pencil,
  Repeat,
  Trash2,
} from 'lucide-react';
import { useState, type DragEvent } from 'react';
import type { Task } from '../types/task';
import { formatDueDate, isTaskOverdue } from '../utils/taskHelpers';

interface TaskItemProps {
  task: Task;
  draggableEnabled: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDrop: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => Promise<boolean>;
}

const PRIORITY_TEXT: Record<Task['priority'], { label: string; className: string }> = {
  high: {
    label: 'High priority',
    className: 'text-red-700 dark:text-red-400 font-medium',
  },
  medium: {
    label: 'Medium priority',
    className: 'text-amber-700 dark:text-amber-400 font-medium',
  },
  low: {
    label: 'Low priority',
    className: 'text-slate-500 dark:text-slate-400',
  },
};

export function TaskItem({
  task,
  draggableEnabled,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onToggleComplete,
  onToggleSubtask,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const [subtasksExpanded, setSubtasksExpanded] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const overdue = isTaskOverdue(task);
  const completedSubtasks = task.subtasks.filter((s) => s.is_completed).length;
  const hasSubtasks = task.subtasks.length > 0;
  const priorityInfo = PRIORITY_TEXT[task.priority];

  const handleConfirmDelete = async () => {
    setDeleting(true);
    await onDelete(task.id);
    setDeleting(false);
    setConfirmingDelete(false);
  };

  return (
    <div
      draggable={draggableEnabled}
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragOver={(e) => onDragOver(e, task.id)}
      onDrop={(e) => onDrop(e, task.id)}
      onDragEnd={onDragEnd}
      className={`group rounded-xl border transition-colors duration-150 ${
        isDragOver
          ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30'
          : overdue
          ? 'border-red-300 bg-red-50/55 dark:border-red-900/80 dark:bg-red-950/25'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="px-4 py-3.5 flex items-start gap-3">
        {draggableEnabled && (
          <div
            title="Drag to reorder"
            className="mt-0.5 text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0 hidden sm:flex items-center"
          >
            <GripVertical className="w-4 h-4" />
          </div>
        )}

        {/* Completion checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={task.is_completed}
          aria-label={
            task.is_completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          onClick={() => onToggleComplete(task)}
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
            task.is_completed
              ? 'bg-blue-600 border-blue-600 text-white'
              : overdue
              ? 'border-red-400 dark:border-red-700 bg-white dark:bg-slate-950 hover:border-red-600'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 hover:border-blue-600 dark:hover:border-blue-500'
          }`}
        >
          {task.is_completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
        </button>

        {/* Main task body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3
              className={`text-sm sm:text-[15px] font-medium leading-snug break-words ${
                task.is_completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : overdue
                  ? 'text-red-950 dark:text-red-100'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {task.title}
            </h3>

            {/* Row actions */}
            <div className="flex items-center gap-1 shrink-0">
              {confirmingDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={deleting}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {deleting ? 'Deleting...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-2 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit "${task.title}"`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    aria-label={`Delete "${task.title}"`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1 text-sm leading-relaxed break-words ${
                task.is_completed
                  ? 'text-slate-400 dark:text-slate-500'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Unboxed metadata row */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className={priorityInfo.className}>{priorityInfo.label}</span>

            {task.category && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {task.category}
                </span>
              </>
            )}

            {task.due_date && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                    overdue
                      ? 'text-red-700 dark:text-red-400 font-semibold'
                      : task.is_completed
                      ? 'text-slate-400 dark:text-slate-500'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {overdue && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                  {overdue ? `Overdue (${formatDueDate(task.due_date)})` : formatDueDate(task.due_date)}
                </span>
              </>
            )}

            {task.recurrence !== 'none' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Repeat className="w-3 h-3" />
                  Repeats {task.recurrence}
                </span>
              </>
            )}

            {hasSubtasks && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setSubtasksExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-mono tabular-nums"
                >
                  {subtasksExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                  {completedSubtasks}/{task.subtasks.length} subtasks
                </button>
              </>
            )}
          </div>

          {/* Expandable subtasks checklist */}
          {hasSubtasks && subtasksExpanded && (
            <ul className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              {task.subtasks.map((st) => (
                <li key={st.id} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={st.is_completed}
                    onClick={() => onToggleSubtask(task, st.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                      st.is_completed
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 hover:border-blue-600'
                    }`}
                  >
                    {st.is_completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </button>
                  <span
                    className={`text-xs sm:text-sm ${
                      st.is_completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {st.title}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
