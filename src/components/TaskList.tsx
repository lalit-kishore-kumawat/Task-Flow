import { useState, type DragEvent } from 'react';
import type { Task } from '../types/task';
import { EmptyState } from './EmptyState';
import { Loader } from './Loader';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  hasActiveFilters: boolean;
  draggableEnabled: boolean;
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => Promise<boolean>;
  onReorder: (orderedTasks: Task[]) => Promise<void>;
  onCreateTask: () => void;
  onClearFilters: () => void;
}

export function TaskList({
  tasks,
  loading,
  hasActiveFilters,
  draggableEnabled,
  onToggleComplete,
  onToggleSubtask,
  onEdit,
  onDelete,
  onReorder,
  onCreateTask,
  onClearFilters,
}: TaskListProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  if (loading) {
    return <Loader variant="list" />;
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        hasActiveFilters={hasActiveFilters}
        onCreateTask={onCreateTask}
        onClearFilters={onClearFilters}
      />
    );
  }

  const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    if (!draggableEnabled) return;
    setDraggingId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    if (!draggableEnabled || !draggingId || draggingId === taskId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverId !== taskId) {
      setDragOverId(taskId);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>, targetTaskId: string) => {
    if (!draggableEnabled) return;
    e.preventDefault();
    const sourceId = draggingId || e.dataTransfer.getData('text/plain');
    setDraggingId(null);
    setDragOverId(null);

    if (!sourceId || sourceId === targetTaskId) return;

    const sourceIndex = tasks.findIndex((t) => t.id === sourceId);
    const targetIndex = tasks.findIndex((t) => t.id === targetTaskId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const reordered = [...tasks];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    await onReorder(reordered);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverId(null);
  };

  return (
    <div className="space-y-2.5">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          draggableEnabled={draggableEnabled}
          isDragging={draggingId === task.id}
          isDragOver={dragOverId === task.id}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragEnd={handleDragEnd}
          onToggleComplete={onToggleComplete}
          onToggleSubtask={onToggleSubtask}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
