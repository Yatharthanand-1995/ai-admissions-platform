'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { profileApi, UpdateProfileDto } from '@/lib/api/profile';
import { ProfileWizard } from '@/components/profile/ProfileWizard';
import { useAuthStore } from '@/store/auth-store';

export default function OnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const handleComplete = async (data: UpdateProfileDto) => {
    setIsSubmitting(true);
    try {
      await profileApi.updateProfile(data);
      // Redirect to dashboard after successful onboarding
      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      setIsSubmitting(false);
      throw error;
    }
  };

  const handleSkip = () => {
    // Allow users to skip onboarding and go directly to dashboard
    router.push('/dashboard');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <div className="bg-card/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Welcome! Let's get started</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Complete your profile to get personalized program recommendations
              </p>
            </div>
            <button
              onClick={handleSkip}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors underline"
              disabled={isSubmitting}
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>

      {/* Onboarding Wizard */}
      <div className="container mx-auto px-4 py-8">
        <ProfileWizard
          initialData={{}}
          onComplete={handleComplete}
          onCancel={handleSkip}
        />
      </div>
    </div>
  );
}
