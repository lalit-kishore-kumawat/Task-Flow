import { CheckSquare, Plus, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  hasActiveFilters: boolean;
  onCreateTask: () => void;
  onClearFilters: () => void;
}

export function EmptyState({
  hasActiveFilters,
  onCreateTask,
  onClearFilters,
}: EmptyStateProps) {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 px-6 py-14 text-center">
      <div className="mx-auto w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 mb-4">
        <CheckSquare className="w-5 h-5" />
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {hasActiveFilters ? 'No tasks match your filters' : 'Your task list is empty'}
      </h3>

      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
        {hasActiveFilters
          ? 'Try clearing your search query or adjusting the status, priority, or due date filters.'
          : 'Create your first task with a priority, due date, category, or subtasks to get started.'}
      </p>

      <div className="mt-6 flex items-center justify-center gap-3">
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Clear filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Create first task
          </button>
        )}
      </div>
    </div>
  );
}
