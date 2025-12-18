import { apiClient } from '../api-client';
import { ProgramsResponse, Program } from '@/types/program';

export interface ProgramFilters {
  search?: string;
  country?: string;
  degree?: string;
  field?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  featured?: boolean;
}

export async function getPrograms(filters: ProgramFilters = {}): Promise<ProgramsResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });

  const response = await apiClient.get(`/programs?${params.toString()}`);
  return response.data;
}

export async function getProgram(id: string): Promise<Program> {
  const response = await apiClient.get(`/programs/${id}`);
  return response.data.data;
}

export async function getUniversities(filters: { search?: string; country?: string; page?: number; limit?: number } = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });

  const response = await apiClient.get(`/universities?${params.toString()}`);
  return response.data;
}

export async function getUniversity(id: string) {
  const response = await apiClient.get(`/universities/${id}`);
  return response.data.data;
}

export async function comparePrograms(programIds: string[]): Promise<Program[]> {
  const response = await apiClient.post('/programs/compare', { programIds });
  return response.data.data;
}

export interface ProgramRecommendation {
  programId: string;
  matchScore: number;
  matchCategory: 'reach' | 'target' | 'safety';
  matchReasons: string[];
  missingRequirements: string[];
  program: Program;
}

export interface RecommendationFilters {
  degree?: string;
  field?: string;
  countryId?: string;
  limit?: number;
}

export async function getRecommendedPrograms(filters: RecommendationFilters = {}): Promise<ProgramRecommendation[]> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });

  const response = await apiClient.get(`/programs/me/recommended?${params.toString()}`);
  return response.data.data;
}

export interface ProgramRequirements {
  programId: string;
  programName: string;
  degree: string;
  academicRequirements: any[];
  testRequirements: any[];
  languageRequirements: any[];
  experienceRequirements: any[];
  documentRequirements: string[];
  deadlines: any[];
}

export async function getProgramRequirements(programId: string): Promise<ProgramRequirements> {
  const response = await apiClient.get(`/programs/${programId}/requirements`);
  return response.data.data;
}
