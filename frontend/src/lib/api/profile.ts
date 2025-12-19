import { apiClient } from '../api-client';

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  nationality?: string;
  currentCountry?: string;
  currentCity?: string;
  preferredStudyCountries?: string[];
  preferredStudyLevel?: string;
  preferredFields?: string[];
  budgetMin?: number;
  budgetMax?: number;
  budgetCurrency?: string;
  targetIntake?: string;
  highestEducation?: string;
  institutionName?: string;
  graduationYear?: number;
  gpa?: number;
  gpaScale?: number;
  fieldOfStudy?: string;
  ieltsScore?: number;
  toeflScore?: number;
  duolingoScore?: number;
  greScore?: number;
  gmatScore?: number;
  satScore?: number;
  actScore?: number;
  hasWorkExperience?: boolean;
  yearsOfExperience?: number;
  currentJobTitle?: string;
  industryExperience?: string;
}

export interface UserProfile extends UpdateProfileDto {
  id: string;
  userId: string;
  profileCompletionScore: number;
  createdAt: string;
  updatedAt: string;
}

export const profileApi = {
  async getProfile(): Promise<UserProfile> {
    const response = await apiClient.get('/me/profile');
    return response.data.data;
  },

  async updateProfile(data: UpdateProfileDto): Promise<UserProfile> {
    const response = await apiClient.post('/me/profile', data);
    return response.data.data;
  },

  async fillWithSampleData(): Promise<UserProfile> {
    const response = await apiClient.post('/me/profile/sample-data');
    return response.data.data;
  },
};
