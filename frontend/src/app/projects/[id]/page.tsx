'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { projectsService } from '@/services/projects.service';
import { tasksService } from '@/services/tasks.service';
import { Project, Task, TaskStatus } from '@/types';
import Navbar from '@/components/layout/Navbar';
import TaskCard from '@/components/tasks/TaskCard';
import CreateTaskModal from '@/components/tasks/CreateTaskModal';

// The 3 kanban columns
const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo',        label: 'To Do',       color: 'text-gray-400'   },
  { status: 'in-progress', label: 'In Progress',  color: 'text-amber-400'  },
  { status: 'done',        label: 'Done',         color: 'text-emerald-400'},
];

export default function ProjectDetailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = Number(params.id);

  const [project, setProject]     = useState<Project | null>(null);
  const [tasks, setTasks]         = useState<Task[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError]         = useState('');

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  // Fetch project + tasks in parallel
  useEffect(() => {
    if (user && projectId) fetchData();
  }, [user, projectId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [proj, taskList] = await Promise.all([
        projectsService.getById(projectId),
        tasksService.getByProject(projectId),
      ]);
      setProject(proj);
      setTasks(taskList);
    } catch {
      setError('Project not found or you do not have access');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskCreated = (task: Task) => {
    setTasks((prev) => [task, ...prev]);
    setShowModal(false);
  };

  const handleTaskUpdated = (updated: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleTaskDeleted = (taskId: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // Filter tasks per column
  const tasksByStatus = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/dashboard" className="hover:text-gray-300 transition-colors">
            Dashboard
          </Link>
          <span>›</span>
          <span className="text-gray-300">{project?.name || '...'}</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>

        ) : error ? (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
            {error}{' '}
            <Link href="/dashboard" className="underline">Go back</Link>
          </div>

        ) : (
          <>
            {/* Project header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-white">{project?.name}</h1>
                {project?.description && (
                  <p className="text-gray-400 mt-1">{project.description}</p>
                )}
                {/* Quick stats */}
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="text-gray-500">{tasks.length} total</span>
                  <span className="text-amber-400">{tasksByStatus('in-progress').length} in progress</span>
                  <span className="text-emerald-400">{tasksByStatus('done').length} done</span>
                </div>
              </div>

              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors flex-shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Task
              </button>
            </div>

            {/* Kanban board — 3 columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {COLUMNS.map((col) => (
                <div key={col.status}>

                  {/* Column header */}
                  <div className="flex items-center gap-2 mb-3">
                    <h2 className={`text-sm font-semibold ${col.color}`}>{col.label}</h2>
                    <span className="w-5 h-5 flex items-center justify-center bg-gray-800 text-gray-400 text-xs rounded-full">
                      {tasksByStatus(col.status).length}
                    </span>
                  </div>

                  {/* Tasks in this column */}
                  <div className="space-y-3">
                    {tasksByStatus(col.status).length === 0 ? (
                      <div className="h-20 flex items-center justify-center border border-dashed border-gray-800 rounded-xl">
                        <p className="text-xs text-gray-600">No tasks</p>
                      </div>
                    ) : (
                      tasksByStatus(col.status).map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          projectId={projectId}
                          onUpdated={handleTaskUpdated}
                          onDeleted={handleTaskDeleted}
                        />
                      ))
                    )}
                  </div>

                </div>
              ))}
            </div>
          </>
        )}

      </main>

      {showModal && (
        <CreateTaskModal
          projectId={projectId}
          onCreated={handleTaskCreated}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}