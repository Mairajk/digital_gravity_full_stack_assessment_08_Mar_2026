'use client';

import { useRouter } from 'next/navigation';
import { Project } from '@/types';

interface Props {
  project: Project;
  onDelete: (id: number) => void;
}

export default function ProjectCard({ project, onDelete }: Props) {
  const router = useRouter();

  // Count tasks by status
  const total      = project.tasks?.length || 0;
  const done       = project.tasks?.filter((t) => t.status === 'done').length || 0;
  const inProgress = project.tasks?.filter((t) => t.status === 'in-progress').length || 0;
  const progress   = total > 0 ? Math.round((done / total) * 100) : 0;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent navigating to project when clicking delete
    if (confirm(`Delete "${project.name}"? All tasks will be removed too.`)) {
      onDelete(project.id);
    }
  };

  return (
    <div
      onClick={() => router.push(`/projects/${project.id}`)}
      className="group relative bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-5 cursor-pointer transition-all duration-200"
    >

      {/* Delete button — only visible on hover */}
      <button
        onClick={handleDelete}
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>

      {/* Project name & description */}
      <h3 className="font-semibold text-white pr-8 truncate">{project.name}</h3>
      {project.description && (
        <p className="text-sm text-gray-400 mt-1 line-clamp-2">{project.description}</p>
      )}

      {/* Task count badges */}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className="text-xs text-gray-500">{total} tasks</span>
        {inProgress > 0 && (
          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-xs rounded-full border border-amber-500/20">
            {inProgress} in progress
          </span>
        )}
        {done > 0 && (
          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-xs rounded-full border border-emerald-500/20">
            {done} done
          </span>
        )}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {total === 0 && (
        <p className="text-xs text-gray-600 mt-3 italic">No tasks yet</p>
      )}

      {/* Created date */}
      <div className="mt-4 pt-3 border-t border-gray-800">
        <span className="text-xs text-gray-600">
          {new Date(project.createdAt).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
          })}
        </span>
      </div>

    </div>
  );
}