'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { profileApi, UserProfile, UpdateProfileDto } from '@/lib/api/profile';
import { ProfileWizard } from '@/components/profile/ProfileWizard';
import EducationList from '@/components/profile/EducationList';
import { Button } from '@/components/ui/button';
import { Edit, CheckCircle2, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { Navbar } from '@/components/layout/Navbar';

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (isAuthenticated) {
      loadProfile();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await profileApi.getProfile();
      setProfile(data);
      // If profile is very incomplete, show wizard by default
      if (data.profileCompletionScore < 20) {
        setEditMode(true);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (data: UpdateProfileDto) => {
    try {
      const updated = await profileApi.updateProfile(data);
      setProfile(updated);
      setEditMode(false);
    } catch (error) {
      console.error('Failed to save profile:', error);
      throw error;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (editMode) {
    // Extract only the fields that can be updated (exclude read-only fields)
    const editableData = profile ? {
      firstName: profile.firstName,
      lastName: profile.lastName,
      dateOfBirth: profile.dateOfBirth,
      nationality: profile.nationality,
      currentCountry: profile.currentCountry,
      currentCity: profile.currentCity,
      preferredStudyCountries: profile.preferredStudyCountries,
      preferredStudyLevel: profile.preferredStudyLevel,
      preferredFields: profile.preferredFields,
      budgetMin: profile.budgetMin,
      budgetMax: profile.budgetMax,
      budgetCurrency: profile.budgetCurrency,
      targetIntake: profile.targetIntake,
      highestEducation: profile.highestEducation,
      institutionName: profile.institutionName,
      graduationYear: profile.graduationYear,
      gpa: profile.gpa,
      gpaScale: profile.gpaScale,
      fieldOfStudy: profile.fieldOfStudy,
      ieltsScore: profile.ieltsScore,
      toeflScore: profile.toeflScore,
      duolingoScore: profile.duolingoScore,
      greScore: profile.greScore,
      gmatScore: profile.gmatScore,
      satScore: profile.satScore,
      actScore: profile.actScore,
      hasWorkExperience: profile.hasWorkExperience,
      yearsOfExperience: profile.yearsOfExperience,
      currentJobTitle: profile.currentJobTitle,
      industryExperience: profile.industryExperience,
    } : {};

    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="py-8">
        <div className="container mx-auto px-4">
          <ProfileWizard
            initialData={editableData}
            onComplete={handleSaveProfile}
            onCancel={() => setEditMode(false)}
          />
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {profile?.firstName && profile?.lastName
                  ? `${profile.firstName} ${profile.lastName}`
                  : 'My Profile'}
              </h1>
              <p className="text-muted-foreground">Manage your personal and academic information</p>
            </div>
            <Button onClick={() => setEditMode(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Profile Completion */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-primary" />
              <div>
                <h2 className="text-lg font-semibold text-foreground">Profile Completion</h2>
                <p className="text-sm text-muted-foreground">
                  Complete your profile to get better program recommendations
                </p>
              </div>
            </div>
            <span className="text-2xl font-bold text-primary">{profile?.profileCompletionScore}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div
              className="bg-primary h-3 rounded-full transition-all duration-300"
              style={{ width: `${profile?.profileCompletionScore}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              Basic Information
            </h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-muted-foreground">Full Name</dt>
                <dd className="text-foreground">
                  {profile?.firstName && profile?.lastName
                    ? `${profile.firstName} ${profile.lastName}`
                    : 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Date of Birth</dt>
                <dd className="text-foreground">
                  {profile?.dateOfBirth
                    ? new Date(profile.dateOfBirth).toLocaleDateString()
                    : 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Nationality</dt>
                <dd className="text-foreground">{profile?.nationality || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Current Location</dt>
                <dd className="text-foreground">
                  {profile?.currentCity && profile?.currentCountry
                    ? `${profile.currentCity}, ${profile.currentCountry}`
                    : profile?.currentCountry || 'Not set'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Academic Background */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Academic Background</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-muted-foreground">Highest Education</dt>
                <dd className="text-foreground capitalize">
                  {profile?.highestEducation?.replace('_', ' ') || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Institution</dt>
                <dd className="text-foreground">{profile?.institutionName || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Field of Study</dt>
                <dd className="text-foreground">{profile?.fieldOfStudy || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">GPA</dt>
                <dd className="text-foreground">
                  {profile?.gpa && profile?.gpaScale
                    ? `${profile.gpa} / ${profile.gpaScale}`
                    : 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Graduation Year</dt>
                <dd className="text-foreground">{profile?.graduationYear || 'Not set'}</dd>
              </div>
            </dl>
          </div>

          {/* Test Scores */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Test Scores</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-muted-foreground">IELTS</dt>
                <dd className="text-foreground">{profile?.ieltsScore || 'Not taken'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">TOEFL</dt>
                <dd className="text-foreground">{profile?.toeflScore || 'Not taken'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">GRE</dt>
                <dd className="text-foreground">{profile?.greScore || 'Not taken'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">GMAT</dt>
                <dd className="text-foreground">{profile?.gmatScore || 'Not taken'}</dd>
              </div>
            </dl>
          </div>

          {/* Study Preferences */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Study Preferences</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-muted-foreground">Preferred Study Level</dt>
                <dd className="text-foreground capitalize">
                  {profile?.preferredStudyLevel || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Target Intake</dt>
                <dd className="text-foreground">{profile?.targetIntake || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Budget Range</dt>
                <dd className="text-foreground">
                  {profile?.budgetMin && profile?.budgetMax
                    ? `$${profile.budgetMin.toLocaleString()} - $${profile.budgetMax.toLocaleString()}`
                    : 'Not set'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Education History Section */}
        <div className="mt-8">
          <EducationList />
        </div>
      </div>
    </div>
  );
}
