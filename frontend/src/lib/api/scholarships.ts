import { apiClient } from '../api-client';

// Types
export interface Scholarship {
  id: string;
  name: string;
  description: string;
  amount: number;
  amountCurrency: string;
  amountType: string; // full, partial, fixed
  type: string; // merit, need-based, athletic, diversity, country-specific
  provider: string; // university, government, private
  universityId?: string;
  programId?: string;
  countryId?: string;
  applicationDeadline?: string;
  applicationUrl?: string;
  applicationProcess?: string;
  documentsRequired: string[];
  numberOfAwards?: number;
  renewable: boolean;
  renewalCriteria?: string;
  contactEmail?: string;
  notes?: string;
  isActive: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  university?: {
    id: string;
    name: string;
    shortName: string;
    city: string;
    country: {
      name: string;
      code: string;
      flagEmoji?: string;
    };
  };
  eligibilityCriteria: ScholarshipEligibility[];
}

export interface ScholarshipEligibility {
  id: string;
  scholarshipId: string;
  criteriaType: string; // gpa, test_score, nationality, field, income, gender
  criteriaName: string;
  criteriaValue?: string;
  operator: string; // >=, <=, =, IN, NOT_IN
  isRequired: boolean;
  description?: string;
}

export interface SavedScholarship {
  id: string;
  userId: string;
  scholarshipId: string;
  notes?: string;
  status: string; // interested, applied, awarded, rejected
  appliedAt?: string;
  awardedAt?: string;
  awardAmount?: number;
  createdAt: string;
  updatedAt: string;
  scholarship: Scholarship;
}

export interface ScholarshipQuery {
  search?: string;
  type?: string;
  provider?: string;
  universityId?: string;
  amountType?: string;
  country?: string;
  page?: number;
  limit?: number;
  sortBy?: 'amount' | 'deadline' | 'name' | 'numberOfAwards';
  sortOrder?: 'asc' | 'desc';
}

export interface EligibilityCheck {
  scholarshipId: string;
  gpa?: number;
  greScore?: number;
  gmatScore?: number;
  toeflScore?: number;
  ieltsScore?: number;
  nationality?: string;
  field?: string;
  fields?: string[];
  householdIncome?: number;
}

export interface EligibilityResult {
  eligible: boolean;
  matchedCriteria: {
    criteriaName: string;
    userValue: any;
    requiredValue: string;
    met: boolean;
  }[];
  missingCriteria: string[];
  score: number; // 0-100
}

export interface MatchedScholarship {
  scholarship: Scholarship;
  matchScore: number; // 0-100
  eligibilityScore: number; // 0-100
  eligible: boolean;
  matchReasons: string[];
  missingCriteria: string[];
  lastCalculated?: string;
}

export const scholarshipsApi = {
  /**
   * Get all scholarships with filters
   */
  async getScholarships(query?: ScholarshipQuery): Promise<{
    data: Scholarship[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const response = await apiClient.get('/scholarships', { params: query });
    return {
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  /**
   * Get scholarship by ID
   */
  async getScholarship(id: string): Promise<Scholarship> {
    const response = await apiClient.get(`/scholarships/${id}`);
    return response.data.data;
  },

  /**
   * Check eligibility for a scholarship
   */
  async checkEligibility(data: EligibilityCheck): Promise<EligibilityResult> {
    const response = await apiClient.post('/scholarships/check-eligibility', data);
    return response.data.data;
  },

  /**
   * Get scholarships for a specific program
   */
  async getScholarshipsByProgram(programId: string): Promise<Scholarship[]> {
    const response = await apiClient.get(`/scholarships/program/${programId}`);
    return response.data.data;
  },

  /**
   * Save a scholarship
   */
  async saveScholarship(data: { scholarshipId: string; notes?: string; status?: string }): Promise<SavedScholarship> {
    const response = await apiClient.post('/scholarships/me/saved', data);
    return response.data.data;
  },

  /**
   * Get user's saved scholarships
   */
  async getSavedScholarships(): Promise<SavedScholarship[]> {
    const response = await apiClient.get('/scholarships/me/saved');
    return response.data.data;
  },

  /**
   * Update saved scholarship
   */
  async updateSavedScholarship(
    scholarshipId: string,
    data: { notes?: string; status?: string; appliedAt?: string; awardedAt?: string; awardAmount?: number },
  ): Promise<SavedScholarship> {
    const response = await apiClient.patch(`/scholarships/me/saved/${scholarshipId}`, data);
    return response.data.data;
  },

  /**
   * Remove saved scholarship
   */
  async removeSavedScholarship(scholarshipId: string): Promise<void> {
    await apiClient.delete(`/scholarships/me/saved/${scholarshipId}`);
  },

  /**
   * Get matched scholarships for current user
   */
  async getMatchedScholarships(limit?: number): Promise<MatchedScholarship[]> {
    const response = await apiClient.get('/scholarships/me/matched', {
      params: { limit },
    });
    return response.data.data;
  },

  /**
   * Refresh matched scholarships
   */
  async refreshMatchedScholarships(): Promise<MatchedScholarship[]> {
    const response = await apiClient.post('/scholarships/me/matched/refresh');
    return response.data.data;
  },
};
