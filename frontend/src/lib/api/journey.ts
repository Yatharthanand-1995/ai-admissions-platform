import { apiClient } from '../api-client';
import { Program } from '@/types/program';

export interface SavedProgram {
  id: string;
  userId: string;
  programId: string;
  notes?: string;
  status: 'interested' | 'applied' | 'accepted' | 'rejected' | 'enrolled';
  appliedAt?: string;
  createdAt: string;
  updatedAt: string;
  program: Program;
}

export interface JourneyTask {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: 'Application' | 'Test' | 'Document' | 'Financial' | 'Visa' | 'Other';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  completedAt?: string;
  programId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Timeline {
  upcomingDeadlines: Array<{
    programName: string;
    universityName: string;
    intakeDate: string;
    programId: string;
  }>;
  upcomingTasks: JourneyTask[];
  suggestedTasks: Array<{
    title: string;
    description: string;
    category: string;
    priority: string;
  }>;
  stats: {
    savedPrograms: number;
    totalTasks: number;
    completedTasks: number;
    profileCompletion: number;
  };
}

export const journeyApi = {
  // Saved Programs
  async getSavedPrograms(): Promise<SavedProgram[]> {
    const response = await apiClient.get('/me/saved-programs');
    return response.data.data;
  },

  async saveProgram(data: { programId: string; notes?: string; status?: string }): Promise<SavedProgram> {
    const response = await apiClient.post('/me/saved-programs', data);
    return response.data.data;
  },

  async updateSavedProgram(programId: string, data: { notes?: string; status?: string }): Promise<SavedProgram> {
    const response = await apiClient.patch(`/me/saved-programs/${programId}`, data);
    return response.data.data;
  },

  async removeSavedProgram(programId: string): Promise<void> {
    await apiClient.delete(`/me/saved-programs/${programId}`);
  },

  // Tasks
  async getTasks(filters?: { status?: string; category?: string }): Promise<JourneyTask[]> {
    const response = await apiClient.get('/me/tasks', { params: filters });
    return response.data.data;
  },

  async createTask(data: {
    title: string;
    description?: string;
    category: string;
    priority?: string;
    dueDate?: string;
    programId?: string;
  }): Promise<JourneyTask> {
    const response = await apiClient.post('/me/tasks', data);
    return response.data.data;
  },

  async updateTask(id: string, data: Partial<JourneyTask>): Promise<JourneyTask> {
    const response = await apiClient.patch(`/me/tasks/${id}`, data);
    return response.data.data;
  },

  async deleteTask(id: string): Promise<void> {
    await apiClient.delete(`/me/tasks/${id}`);
  },

  // Timeline
  async getTimeline(): Promise<Timeline> {
    const response = await apiClient.get('/me/timeline');
    return response.data.data;
  },
};
