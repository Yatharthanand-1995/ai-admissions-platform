'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  uploadDocument,
  getUserDocuments,
  deleteDocument,
  getComprehensiveAnalysis,
  type Document,
  type ComprehensiveAnalysis,
} from '@/lib/api/documents';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuthStore } from '@/store/auth-store';

export default function DocumentsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [analysis, setAnalysis] = useState<ComprehensiveAnalysis | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    loadDocuments();
  }, [isAuthenticated, router]);

  const loadDocuments = async () => {
    try {
      setIsLoading(true);
      const docs = await getUserDocuments();
      setDocuments(docs);

      // Load comprehensive analysis if there are documents
      if (docs.length > 0) {
        const { analysis: analysisData } = await getComprehensiveAnalysis();
        setAnalysis(analysisData);
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      await uploadDocument(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Reload documents and analysis
      await loadDocuments();

      setSelectedFile(null);
      setUploadProgress(0);
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await deleteDocument(documentId);
      await loadDocuments();
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document');
    }
  };

  const getDocTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      cv: 'CV/Resume',
      sop: 'Statement of Purpose',
      lor: 'Letter of Recommendation',
      transcript: 'Transcript',
      essay: 'Essay',
    };
    return labels[type] || type.toUpperCase();
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      uploaded: 'bg-blue-500',
      processing: 'bg-yellow-500',
      scored: 'bg-green-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Document Manager</h1>
          <p className="text-gray-600">
            Upload your CV, SOP, LORs, and other documents for AI-powered analysis and scholarship matching
          </p>
        </div>

        {/* Upload Section */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Upload Document</h2>

          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
                disabled={isUploading}
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center space-y-2"
              >
                <svg
                  className="w-12 h-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <span className="text-sm text-gray-600">
                  {selectedFile ? selectedFile.name : 'Click to select a file'}
                </span>
                <span className="text-xs text-gray-500">PDF, DOC, DOCX, or TXT (Max 10MB)</span>
              </label>
            </div>

            {selectedFile && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
                <Button onClick={() => setSelectedFile(null)} variant="outline" size="sm">
                  Clear
                </Button>
              </div>
            )}

            {isUploading && (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-center text-gray-600">
                  Uploading and analyzing... {uploadProgress}%
                </p>
              </div>
            )}

            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="w-full"
            >
              {isUploading ? 'Uploading...' : 'Upload and Analyze'}
            </Button>
          </div>
        </Card>

        {/* Comprehensive Analysis */}
        {analysis && (
          <Card className="p-6 mb-8 bg-gradient-to-br from-indigo-50 to-purple-50">
            <h2 className="text-xl font-semibold mb-4">📊 Comprehensive Profile Analysis</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Overall Score</p>
                <p className={`text-3xl font-bold ${getScoreColor(analysis.overallScore)}`}>
                  {analysis.overallScore}/100
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Documents Uploaded</p>
                <p className="text-3xl font-bold text-indigo-600">
                  {Object.keys(analysis.documentScores).length}
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Scholarship Matches</p>
                <p className="text-3xl font-bold text-green-600">
                  {analysis.scholarshipRecommendations.length}
                </p>
              </div>
            </div>

            {/* Document Scores */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Document Scores</h3>
              <div className="space-y-2">
                {Object.entries(analysis.documentScores).map(([type, score]) => (
                  <div key={type} className="flex items-center justify-between bg-white p-3 rounded-lg">
                    <span className="font-medium">{getDocTypeLabel(type)}</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                      <span className={`font-bold ${getScoreColor(score)}`}>{score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scholarship Recommendations */}
            {analysis.scholarshipRecommendations.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-3">🎓 Top Scholarship Matches (Based on Your Documents)</h3>
                <div className="space-y-3">
                  {analysis.scholarshipRecommendations.slice(0, 5).map((match) => (
                    <div key={match.scholarshipId} className="bg-white p-4 rounded-lg shadow-sm">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-lg">{match.scholarshipName}</h4>
                        <Badge className="bg-green-600">
                          {match.matchScore}% Match
                        </Badge>
                      </div>
                      <ul className="space-y-1">
                        {match.matchReasons.map((reason, idx) => (
                          <li key={idx} className="text-sm text-gray-600 flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {analysis.scholarshipRecommendations.length > 5 && (
                  <Button
                    variant="outline"
                    className="w-full mt-3"
                    onClick={() => router.push('/scholarships/matched')}
                  >
                    View All {analysis.scholarshipRecommendations.length} Matches
                  </Button>
                )}
              </div>
            )}

            {/* Suggestions */}
            {analysis.suggestions.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">💡 Suggestions</h3>
                <ul className="space-y-2">
                  {analysis.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start bg-white p-3 rounded-lg">
                      <span className="text-indigo-500 mr-2 mt-0.5">→</span>
                      <span className="text-sm text-gray-700">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        )}

        {/* Documents List */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">My Documents</h2>

          {documents.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="w-16 h-16 text-gray-400 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-gray-600 mb-2">No documents uploaded yet</p>
              <p className="text-sm text-gray-500">
                Upload your CV, SOP, and other documents to get AI-powered analysis
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <svg
                        className="w-6 h-6 text-indigo-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-medium">{doc.fileName}</h3>
                        <Badge variant="secondary">{getDocTypeLabel(doc.type)}</Badge>
                        <Badge className={getStatusColor(doc.status)}>
                          {doc.status}
                        </Badge>
                      </div>

                      <p className="text-sm text-gray-500 mb-2">
                        {(doc.fileSize / 1024 / 1024).toFixed(2)} MB •{' '}
                        {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>

                      {doc.status === 'scored' && doc.aiScore !== null && (
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">AI Score:</span>
                            <span className={`font-bold ${getScoreColor(doc.aiScore)}`}>
                              {doc.aiScore}/100
                            </span>
                          </div>

                          {doc.aiSuggestions && (
                            <details className="text-sm">
                              <summary className="cursor-pointer text-indigo-600 hover:text-indigo-700">
                                View AI Suggestions
                              </summary>
                              <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                                <p className="text-gray-700 whitespace-pre-line">
                                  {doc.aiSuggestions}
                                </p>
                              </div>
                            </details>
                          )}
                        </div>
                      )}

                      {doc.status === 'processing' && (
                        <div className="flex items-center space-x-2 text-sm text-yellow-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                          <span>AI analysis in progress...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(doc.id)}
                    className="ml-4"
                  >
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
