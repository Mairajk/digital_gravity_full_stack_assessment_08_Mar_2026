'use client';

import { useState } from 'react';
import { Task, TaskStatus } from '@/types';
import { tasksService } from '@/services/tasks.service';

interface Props {
  task: Task;
  projectId: number;
  onUpdated: (task: Task) => void;
  onDeleted: (taskId: number) => void;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo',        label: 'To Do'       },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done',        label: 'Done'        },
];

export default function TaskCard({ task, projectId, onUpdated, onDeleted }: Props) {
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleStatusChange = async (status: TaskStatus) => {
    if (status === task.status) return; // no change, skip
    setUpdating(true);
    try {
      const updated = await tasksService.updateStatus(projectId, task.id, status);
      onUpdated(updated);
    } catch {
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${task.title}"?`)) return;
    setDeleting(true);
    try {
      await tasksService.delete(projectId, task.id);
      onDeleted(task.id);
    } catch {
      alert('Failed to delete task');
      setDeleting(false);
    }
  };

  return (
    <div className={`group bg-gray-900 border border-gray-800 rounded-xl p-4 transition-opacity ${deleting ? 'opacity-50' : ''}`}>

      {/* Title row */}
      <div className="flex items-start justify-between gap-2">
        <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-gray-500' : 'text-white'}`}>
          {task.title}
        </p>

        {/* Delete button — shows on hover */}
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="opacity-0 group-hover:opacity-100 flex-shrink-0 w-6 h-6 flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{task.description}</p>
      )}

      {/* Status buttons */}
      <div className="flex items-center gap-1.5 mt-3">
        {updating ? (
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        ) : (
          STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleStatusChange(opt.value)}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${
                task.status === opt.value
                  ? opt.value === 'todo'
                    ? 'bg-gray-700 text-gray-300 border border-gray-600'
                    : opt.value === 'in-progress'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-gray-600 hover:text-gray-400 border border-transparent'
              }`}
            >
              {opt.label}
            </button>
          ))
        )}
      </div>

    </div>
  );
}