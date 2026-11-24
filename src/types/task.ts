export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export type StatusFilter = 'all' | 'pending' | 'completed';
export type DueDateFilter = 'all' | 'today' | 'upcoming' | 'overdue';
export type PriorityFilter = 'all' | TaskPriority;
export type SortOption = 'position' | 'due_date' | 'priority' | 'created_at';

export interface Subtask {
  id: string;
  title: string;
  is_completed: boolean;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  category: string | null;
  due_date: string | null;
  is_completed: boolean;
  position: number;
  subtasks: Subtask[];
  recurrence: TaskRecurrence;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  priority: TaskPriority;
  category?: string | null;
  due_date?: string | null;
  is_completed?: boolean;
  subtasks?: Subtask[];
  recurrence?: TaskRecurrence;
}

export interface TaskFilters {
  search: string;
  status: StatusFilter;
  priority: PriorityFilter;
  category: string;
  dueDate: DueDateFilter;
  sortBy: SortOption;
}
