import { apiClient } from './client';

export interface Document {
  id: string;
  type: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  status: string;
  aiScore?: number;
  aiSuggestions?: string;
  aiAnalysis?: any;
}

export interface ComprehensiveAnalysis {
  overallScore: number;
  documentScores: Record<string, number>;
  combinedInfo: {
    education: any[];
    workExperience: any[];
    skills: string[];
    achievements: string[];
    testScores: Record<string, number>;
    researchInterests: string[];
  };
  scholarshipRecommendations: Array<{
    scholarshipId: string;
    scholarshipName: string;
    matchScore: number;
    matchReasons: string[];
  }>;
  suggestions: string[];
}

/**
 * Upload a document
 */
export const uploadDocument = async (file: File): Promise<Document> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data.document;
};

/**
 * Get all user documents
 */
export const getUserDocuments = async (): Promise<Document[]> => {
  const response = await apiClient.get('/documents');
  return response.data.documents;
};

/**
 * Get specific document with analysis
 */
export const getDocument = async (documentId: string): Promise<Document> => {
  const response = await apiClient.get(`/documents/${documentId}`);
  return response.data.document;
};

/**
 * Delete a document
 */
export const deleteDocument = async (documentId: string): Promise<void> => {
  await apiClient.delete(`/documents/${documentId}`);
};

/**
 * Get comprehensive analysis of all documents
 */
export const getComprehensiveAnalysis = async (): Promise<{
  analysis: ComprehensiveAnalysis;
  message: string;
}> => {
  const response = await apiClient.get('/documents/analysis/comprehensive');
  return response.data;
};
