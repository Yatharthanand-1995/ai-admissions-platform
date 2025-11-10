'use client';

import { JourneyTask } from '@/lib/api/journey';
import { CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TaskCardProps {
  task: JourneyTask;
  onStatusChange: (taskId: string, status: JourneyTask['status']) => void;
  onDelete: (taskId: string) => void;
}

const categoryColors = {
  Application: 'bg-blue-500/10 text-blue-500',
  Test: 'bg-purple-500/10 text-purple-500',
  Document: 'bg-green-500/10 text-green-500',
  Financial: 'bg-yellow-500/10 text-yellow-500',
  Visa: 'bg-red-500/10 text-red-500',
  Other: 'bg-gray-500/10 text-gray-500',
};

const priorityColors = {
  low: 'text-gray-500',
  medium: 'text-yellow-500',
  high: 'text-red-500',
};

export function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;

  const handleToggleComplete = () => {
    onStatusChange(task.id, isCompleted ? 'pending' : 'completed');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      className={`bg-card border rounded-lg p-4 hover:shadow-md transition-shadow ${
        isCompleted ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={handleToggleComplete}
          className="mt-1 flex-shrink-0 focus:outline-none"
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground" />
          )}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3
              className={`font-medium text-foreground ${
                isCompleted ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {task.title}
            </h3>

            {/* Delete Button */}
            <button
              onClick={() => onDelete(task.id)}
              className="flex-shrink-0 text-muted-foreground hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {task.description && (
            <p className="text-sm text-muted-foreground mb-3">{task.description}</p>
          )}

          {/* Tags and Due Date */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Badge */}
            <span
              className={`text-xs px-2 py-1 rounded-full font-medium ${
                categoryColors[task.category] || categoryColors.Other
              }`}
            >
              {task.category}
            </span>

            {/* Priority Badge */}
            <span className={`text-xs font-medium ${priorityColors[task.priority]}`}>
              {task.priority.toUpperCase()}
            </span>

            {/* Due Date */}
            {task.dueDate && (
              <div
                className={`flex items-center gap-1 text-xs ${
                  isOverdue ? 'text-red-500' : 'text-muted-foreground'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>{formatDate(task.dueDate)}</span>
                {isOverdue && <span className="font-medium">(Overdue)</span>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Completed Date */}
      {isCompleted && task.completedAt && (
        <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
          Completed on {formatDate(task.completedAt)}
        </div>
      )}
    </div>
  );
}
