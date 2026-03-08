import api from '@/lib/api';
import { Project } from '@/types';

export const projectsService = {

  // Get all projects belonging to the logged-in user
  getAll: async (): Promise<Project[]> => {
    const response = await api.get<Project[]>('/projects');
    return response.data;
  },

  // Get a single project with all its tasks
  getById: async (id: number): Promise<Project> => {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  // Create a new project
  create: async (data: {
    name: string;
    description?: string;
  }): Promise<Project> => {
    const response = await api.post<Project>('/projects', data);
    return response.data;
  },

  // Delete a project (only works if you are the owner)
  delete: async (id: number): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },

};