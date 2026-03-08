import api from '@/lib/api';
import { Task, TaskStatus } from '@/types';

export const tasksService = {

  // Get all tasks for a project
  getByProject: async (projectId: number): Promise<Task[]> => {
    const response = await api.get<Task[]>(`/projects/${projectId}/tasks`);
    return response.data;
  },

  // Create a new task inside a project
  create: async (
    projectId: number,
    data: { title: string; description?: string }
  ): Promise<Task> => {
    const response = await api.post<Task>(`/projects/${projectId}/tasks`, data);
    return response.data;
  },

  // Update just the status of a task
  updateStatus: async (
    projectId: number,
    taskId: number,
    status: TaskStatus
  ): Promise<Task> => {
    const response = await api.patch<Task>(
      `/projects/${projectId}/tasks/${taskId}/status`,
      { status }
    );
    return response.data;
  },

  // Delete a task
  delete: async (projectId: number, taskId: number): Promise<void> => {
    await api.delete(`/projects/${projectId}/tasks/${taskId}`);
  },

};