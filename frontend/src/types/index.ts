// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  name: string;
  email: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// ─── Projects ─────────────────────────────────────────────────────────────────
export interface Project {
  id: number;
  name: string;
  description?: string;   // optional — project may not have a description
  ownerId: number;
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}

// ─── Tasks ────────────────────────────────────────────────────────────────────
export type TaskStatus = 'todo' | 'in-progress' | 'done';  // only these 3 values allowed

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  projectId: number;
  createdAt: string;
  updatedAt: string;
}