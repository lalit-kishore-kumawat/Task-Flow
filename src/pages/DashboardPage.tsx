import { AlertTriangle, Plus, RefreshCw } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { FilterBar } from '../components/FilterBar';
import { Navbar } from '../components/Navbar';
import { SearchBar } from '../components/SearchBar';
import { TaskForm } from '../components/TaskForm';
import { TaskList } from '../components/TaskList';
import { useNotifications } from '../hooks/useNotifications';
import { useTasks } from '../hooks/useTasks';
import type { Task, TaskFilters, TaskInput } from '../types/task';
import { filterAndSortTasks, isTaskOverdue } from '../utils/taskHelpers';

interface DashboardPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  dueDate: 'all',
  sortBy: 'position',
};

export function DashboardPage({ isDark, onToggleTheme }: DashboardPageProps) {
  const {
    tasks,
    loading,
    error,
    refetch,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    toggleSubtask,
    reorderTasks,
  } = useTasks();

  const { isSupported, notificationsEnabled, toggleNotifications } =
    useNotifications(tasks);

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickAdding, setQuickAdding] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const task of tasks) {
      const cat = task.category?.trim();
      if (cat) unique.add(cat);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const filteredTasks = useMemo(
    () => filterAndSortTasks(tasks, filters),
    [tasks, filters]
  );

  const totalCount = tasks.length;
  const completedCount = useMemo(
    () => tasks.filter((t) => t.is_completed).length,
    [tasks]
  );
  const overdueCount = useMemo(
    () => tasks.filter((t) => isTaskOverdue(t)).length,
    [tasks]
  );
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.category !== 'all' ||
    filters.dueDate !== 'all';

  const canDragReorder = filters.sortBy === 'position' && !hasActiveFilters;

  const updateFilters = (patch: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (values: TaskInput): Promise<boolean> => {
    if (editingTask) {
      return updateTask(editingTask.id, values);
    }
    const created = await addTask(values);
    return Boolean(created);
  };

  const handleQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed || quickAdding) return;

    setQuickAdding(true);
    const created = await addTask({
      title: trimmed,
      priority: 'medium',
      recurrence: 'none',
    });
    setQuickAdding(false);
    if (created) {
      setQuickTitle('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        notificationsSupported={isSupported}
        notificationsEnabled={notificationsEnabled}
        onToggleNotifications={toggleNotifications}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Header & Progress Summary */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                My Tasks
              </h1>
              <p className="text-sm font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {completedCount} of {totalCount} done
                {overdueCount > 0 && (
                  <span className="text-red-600 dark:text-red-400 font-medium">
                    {' '}
                    · {overdueCount} overdue
                  </span>
                )}
              </p>
            </div>

            <div
              className="w-full max-w-md h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Task completion progress: ${completedCount} of ${totalCount} done`}
            >
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New task
          </button>
        </section>

        {/* Inline Quick-Add Form */}
        <form
          onSubmit={handleQuickAdd}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Quick add a task title and press Enter..."
            aria-label="Quick add task"
            maxLength={200}
            className="flex-1 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!quickTitle.trim() || quickAdding}
            className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {quickAdding ? 'Adding...' : 'Quick add'}
          </button>
        </form>

        {/* Search & Filter Surface */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3.5">
          <SearchBar
            value={filters.search}
            onChange={(search) => updateFilters({ search })}
          />
          <FilterBar
            filters={filters}
            categories={categories}
            onChange={updateFilters}
          />
        </section>

        {/* Fetch Error Alert */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 flex items-center justify-between gap-3 text-sm text-red-800 dark:text-red-200"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
              <span className="truncate">Error loading tasks: {error}</span>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-800 bg-white dark:bg-slate-900 text-red-700 dark:text-red-300 hover:bg-red-100/60 dark:hover:bg-red-950 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Drag hint when custom order is active and multiple tasks exist */}
        {!loading && filteredTasks.length > 1 && (
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-0.5">
            <span className="font-mono tabular-nums">
              Showing {filteredTasks.length} of {totalCount} tasks
            </span>
            {canDragReorder ? (
              <span className="hidden sm:inline">
                Drag tasks using the handle to reorder
              </span>
            ) : (
              filters.sortBy === 'position' && (
                <span className="hidden sm:inline">
                  Clear filters to drag-and-drop reorder
                </span>
              )
            )}
          </div>
        )}

        {/* Task List */}
        <TaskList
          tasks={filteredTasks}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          draggableEnabled={canDragReorder}
          onToggleComplete={toggleTaskCompletion}
          onToggleSubtask={toggleSubtask}
          onEdit={handleOpenEditModal}
          onDelete={deleteTask}
          onReorder={reorderTasks}
          onCreateTask={handleOpenCreateModal}
          onClearFilters={clearFilters}
        />
      </main>

      <TaskForm
        isOpen={isModalOpen}
        editingTask={editingTask}
        existingCategories={categories}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
