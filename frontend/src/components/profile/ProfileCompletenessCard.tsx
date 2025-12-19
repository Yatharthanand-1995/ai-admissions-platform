'use client';

import { useMemo, useState } from 'react';
import { profileApi } from '@/lib/api/profile';

interface ProfileCompletenessCardProps {
  profile: any; // Replace with proper type
  onProfileUpdate?: () => void; // Callback to reload profile
}

interface RequiredField {
  key: string;
  label: string;
  category: 'Basic' | 'Academic' | 'Test Scores' | 'Preferences';
  isComplete: boolean;
  importance: 'critical' | 'high' | 'medium';
  helpText: string;
}

export function ProfileCompletenessCard({ profile, onProfileUpdate }: ProfileCompletenessCardProps) {
  const [loadingSampleData, setLoadingSampleData] = useState(false);

  const handleFillSampleData = async () => {
    if (!confirm('This will fill your profile with sample data. Continue?')) return;

    setLoadingSampleData(true);
    try {
      await profileApi.fillWithSampleData();
      if (onProfileUpdate) {
        onProfileUpdate();
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to fill sample data:', error);
      alert('Failed to fill sample data. Please try again.');
    } finally {
      setLoadingSampleData(false);
    }
  };

  const requiredFields: RequiredField[] = useMemo(() => [
    // Critical fields for matching
    {
      key: 'firstName',
      label: 'First Name',
      category: 'Basic',
      isComplete: !!profile?.firstName,
      importance: 'critical',
      helpText: 'Required for all applications'
    },
    {
      key: 'lastName',
      label: 'Last Name',
      category: 'Basic',
      isComplete: !!profile?.lastName,
      importance: 'critical',
      helpText: 'Required for all applications'
    },
    {
      key: 'dateOfBirth',
      label: 'Date of Birth',
      category: 'Basic',
      isComplete: !!profile?.dateOfBirth,
      importance: 'critical',
      helpText: 'Required for age eligibility checks'
    },
    {
      key: 'nationality',
      label: 'Nationality',
      category: 'Basic',
      isComplete: !!profile?.nationality,
      importance: 'critical',
      helpText: 'Required for scholarship eligibility'
    },

    // Academic fields
    {
      key: 'gpa',
      label: 'GPA',
      category: 'Academic',
      isComplete: !!profile?.gpa,
      importance: 'critical',
      helpText: 'Critical for scholarship and program matching'
    },
    {
      key: 'highestEducation',
      label: 'Highest Education',
      category: 'Academic',
      isComplete: !!profile?.highestEducation,
      importance: 'high',
      helpText: 'Helps match appropriate programs'
    },
    {
      key: 'fieldOfStudy',
      label: 'Field of Study',
      category: 'Academic',
      isComplete: !!profile?.fieldOfStudy,
      importance: 'high',
      helpText: 'Required for field-specific scholarships'
    },

    // Test Scores
    {
      key: 'englishTest',
      label: 'English Test Score (IELTS/TOEFL)',
      category: 'Test Scores',
      isComplete: !!(profile?.ieltsScore || profile?.toeflScore || profile?.duolingoScore),
      importance: 'high',
      helpText: 'Required for most international programs'
    },
    {
      key: 'standardizedTest',
      label: 'Standardized Test (GRE/GMAT/SAT)',
      category: 'Test Scores',
      isComplete: !!(profile?.greScore || profile?.gmatScore || profile?.satScore || profile?.actScore),
      importance: 'medium',
      helpText: 'May unlock additional scholarships'
    },

    // Preferences
    {
      key: 'preferredStudyLevel',
      label: 'Preferred Study Level',
      category: 'Preferences',
      isComplete: !!profile?.preferredStudyLevel,
      importance: 'high',
      helpText: 'Essential for program matching'
    },
    {
      key: 'preferredStudyCountries',
      label: 'Preferred Countries',
      category: 'Preferences',
      isComplete: Array.isArray(profile?.preferredStudyCountries) && profile.preferredStudyCountries.length > 0,
      importance: 'high',
      helpText: 'Helps filter relevant programs'
    },
    {
      key: 'preferredFields',
      label: 'Preferred Fields',
      category: 'Preferences',
      isComplete: Array.isArray(profile?.preferredFields) && profile.preferredFields.length > 0,
      importance: 'medium',
      helpText: 'Improves match accuracy'
    },
  ], [profile]);

  const stats = useMemo(() => {
    const total = requiredFields.length;
    const completed = requiredFields.filter(f => f.isComplete).length;
    const completionRate = Math.round((completed / total) * 100);

    const critical = requiredFields.filter(f => f.importance === 'critical');
    const criticalComplete = critical.filter(f => f.isComplete).length;

    return {
      total,
      completed,
      completionRate,
      criticalTotal: critical.length,
      criticalComplete,
      canMatch: criticalComplete >= Math.ceil(critical.length * 0.7), // Need 70% of critical fields
    };
  }, [requiredFields]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Basic': return 'bg-blue-100 text-blue-800';
      case 'Academic': return 'bg-green-100 text-green-800';
      case 'Test Scores': return 'bg-purple-100 text-purple-800';
      case 'Preferences': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getImportanceBadge = (importance: string) => {
    switch (importance) {
      case 'critical':
        return <span className="text-xs text-red-600 font-semibold">Critical</span>;
      case 'high':
        return <span className="text-xs text-orange-600">High</span>;
      default:
        return <span className="text-xs text-gray-500">Optional</span>;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Profile Completeness</h3>
        <span className="text-2xl font-bold text-blue-600">{stats.completionRate}%</span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              stats.completionRate >= 80
                ? 'bg-green-500'
                : stats.completionRate >= 50
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`}
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {stats.completed} of {stats.total} fields completed
        </p>
      </div>

      {/* Matching Status */}
      {!stats.canMatch && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-yellow-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="ml-3">
              <p className="text-sm text-yellow-800 font-medium">
                Complete critical fields to unlock matching
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                {stats.criticalComplete}/{stats.criticalTotal} critical fields completed
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Missing Fields by Category */}
      <div className="space-y-4">
        {['Basic', 'Academic', 'Test Scores', 'Preferences'].map((category) => {
          const fields = requiredFields.filter(f => f.category === category && !f.isComplete);
          if (fields.length === 0) return null;

          return (
            <div key={category} className="border-l-4 border-gray-300 pl-4">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-1 rounded ${getCategoryColor(category)}`}>
                  {category}
                </span>
                <span className="text-xs text-gray-500">
                  {fields.length} field{fields.length !== 1 ? 's' : ''} missing
                </span>
              </div>
              <ul className="space-y-2">
                {fields.map((field) => (
                  <li key={field.key} className="text-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-700">{field.label}</span>
                          {getImportanceBadge(field.importance)}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>
                      </div>
                      <button
                        onClick={() => {
                          // Scroll to profile form or open modal
                          const element = document.getElementById('profile-form');
                          element?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="ml-2 text-xs text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap"
                      >
                        Add →
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Call to Action */}
      {stats.completionRate < 100 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-3">
            💡 <strong>Tip:</strong> Complete your profile to get more accurate scholarship and program matches!
          </p>
          <div className="space-y-2">
            <button
              onClick={() => {
                window.location.href = '/profile';
              }}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Complete Profile
            </button>
            <button
              onClick={handleFillSampleData}
              disabled={loadingSampleData}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingSampleData ? 'Filling...' : '🎲 Fill with Sample Data (Demo)'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
