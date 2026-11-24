import type {
  DueDateFilter,
  PriorityFilter,
  SortOption,
  StatusFilter,
  TaskFilters,
} from '../types/task';

interface FilterBarProps {
  filters: TaskFilters;
  categories: string[];
  onChange: (next: Partial<TaskFilters>) => void;
}

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

const DUE_TABS: { value: DueDateFilter; label: string }[] = [
  { value: 'all', label: 'Any date' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
];

export function FilterBar({ filters, categories, onChange }: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Status segmented filter */}
        <div
          role="group"
          aria-label="Filter by status"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800"
        >
          {STATUS_TABS.map((tab) => {
            const active = filters.status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onChange({ status: tab.value })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Due date segmented filter */}
        <div
          role="group"
          aria-label="Filter by due date"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800 overflow-x-auto max-w-full"
        >
          {DUE_TABS.map((tab) => {
            const active = filters.dueDate === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onChange({ dueDate: tab.value })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? tab.value === 'overdue'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Priority, Category, and Sort dropdown controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="shrink-0 font-medium">Priority</span>
          <select
            value={filters.priority}
            onChange={(e) => onChange({ priority: e.target.value as PriorityFilter })}
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="shrink-0 font-medium">Category</span>
          <select
            value={filters.category}
            onChange={(e) => onChange({ category: e.target.value })}
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="shrink-0 font-medium">Sort</span>
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({ sortBy: e.target.value as SortOption })}
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          >
            <option value="position">Custom order (drag)</option>
            <option value="due_date">Due date (soonest)</option>
            <option value="priority">Priority (highest)</option>
            <option value="created_at">Created date (newest)</option>
          </select>
        </label>
      </div>
    </div>
  );
}
