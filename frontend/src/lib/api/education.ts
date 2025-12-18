import { apiClient } from '../api-client';

export interface Education {
  id: string;
  userId: string;
  institutionName: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  gpa?: number;
  gpaScale?: number;
  country?: string;
  city?: string;
  achievements?: string[];
  coursework?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateEducationInput {
  institutionName: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  isCurrent?: boolean;
  gpa?: number;
  gpaScale?: number;
  country?: string;
  city?: string;
  achievements?: string[];
  coursework?: string[];
}

export interface UpdateEducationInput extends Partial<CreateEducationInput> {}

export async function getEducationHistory(): Promise<Education[]> {
  const response = await apiClient.get('/me/education');
  return response.data;
}

export async function getEducation(id: string): Promise<Education> {
  const response = await apiClient.get(`/me/education/${id}`);
  return response.data;
}

export async function createEducation(data: CreateEducationInput): Promise<Education> {
  const response = await apiClient.post('/me/education', data);
  return response.data;
}

export async function updateEducation(id: string, data: UpdateEducationInput): Promise<Education> {
  const response = await apiClient.patch(`/me/education/${id}`, data);
  return response.data;
}

export async function deleteEducation(id: string): Promise<void> {
  await apiClient.delete(`/me/education/${id}`);
}
