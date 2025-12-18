'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UpdateProfileDto } from '@/lib/api/profile';

interface ProfileWizardProps {
  initialData?: Partial<UpdateProfileDto>;
  onComplete: (data: UpdateProfileDto) => Promise<void>;
  onCancel?: () => void;
}

export function ProfileWizard({ initialData = {}, onComplete, onCancel }: ProfileWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<UpdateProfileDto>>(initialData);

  const totalSteps = 4;

  const updateField = (field: keyof UpdateProfileDto, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onComplete(formData as UpdateProfileDto);
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-card border border-border rounded-lg p-6">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            Step {step} of {totalSteps}
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round((step / totalSteps) * 100)}% Complete
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Step 1: Basic Information */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground mb-4">Basic Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                First Name
              </label>
              <Input
                value={formData.firstName || ''}
                onChange={(e) => updateField('firstName', e.target.value)}
                placeholder="John"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Last Name
              </label>
              <Input
                value={formData.lastName || ''}
                onChange={(e) => updateField('lastName', e.target.value)}
                placeholder="Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Date of Birth
            </label>
            <Input
              type="date"
              value={formData.dateOfBirth || ''}
              onChange={(e) => updateField('dateOfBirth', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Nationality
              </label>
              <Input
                value={formData.nationality || ''}
                onChange={(e) => updateField('nationality', e.target.value)}
                placeholder="USA"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Current Country
              </label>
              <Input
                value={formData.currentCountry || ''}
                onChange={(e) => updateField('currentCountry', e.target.value)}
                placeholder="United States"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Current City
            </label>
            <Input
              value={formData.currentCity || ''}
              onChange={(e) => updateField('currentCity', e.target.value)}
              placeholder="New York"
            />
          </div>
        </div>
      )}

      {/* Step 2: Academic Background */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground mb-4">Academic Background</h2>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Highest Education
            </label>
            <select
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground"
              value={formData.highestEducation || ''}
              onChange={(e) => updateField('highestEducation', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="high_school">High School</option>
              <option value="bachelors">Bachelor's Degree</option>
              <option value="masters">Master's Degree</option>
              <option value="phd">PhD</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Institution Name
            </label>
            <Input
              value={formData.institutionName || ''}
              onChange={(e) => updateField('institutionName', e.target.value)}
              placeholder="University of XYZ"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Graduation Year
              </label>
              <Input
                type="number"
                min="1950"
                max="2030"
                value={formData.graduationYear || ''}
                onChange={(e) => updateField('graduationYear', parseInt(e.target.value))}
                placeholder="2020"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Field of Study
              </label>
              <Input
                value={formData.fieldOfStudy || ''}
                onChange={(e) => updateField('fieldOfStudy', e.target.value)}
                placeholder="Computer Science"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                GPA
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={formData.gpa || ''}
                onChange={(e) => {
                  const value = e.target.value ? parseFloat(e.target.value) : undefined;
                  updateField('gpa', isNaN(value as number) ? undefined : value);
                }}
                placeholder="3.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                GPA Scale
              </label>
              <select
                className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground"
                value={formData.gpaScale || ''}
                onChange={(e) => {
                  const value = e.target.value ? parseFloat(e.target.value) : undefined;
                  updateField('gpaScale', isNaN(value as number) ? undefined : value);
                }}
              >
                <option value="">Select...</option>
                <option value="4.0">4.0</option>
                <option value="5.0">5.0</option>
                <option value="10.0">10.0</option>
                <option value="100.0">100.0</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Test Scores */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground mb-4">Test Scores</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Enter your standardized test scores (optional, but helps with program matching)
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                IELTS Score (0-9)
              </label>
              <Input
                type="number"
                step="0.5"
                min="0"
                max="9"
                value={formData.ieltsScore || ''}
                onChange={(e) => updateField('ieltsScore', parseFloat(e.target.value))}
                placeholder="7.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                TOEFL Score (0-120)
              </label>
              <Input
                type="number"
                min="0"
                max="120"
                value={formData.toeflScore || ''}
                onChange={(e) => updateField('toeflScore', parseInt(e.target.value))}
                placeholder="100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                GRE Score (260-340)
              </label>
              <Input
                type="number"
                min="260"
                max="340"
                value={formData.greScore || ''}
                onChange={(e) => updateField('greScore', parseInt(e.target.value))}
                placeholder="320"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                GMAT Score (200-800)
              </label>
              <Input
                type="number"
                min="200"
                max="800"
                value={formData.gmatScore || ''}
                onChange={(e) => updateField('gmatScore', parseInt(e.target.value))}
                placeholder="650"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Study Preferences */}
      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground mb-4">Study Preferences</h2>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Preferred Study Level
            </label>
            <select
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground"
              value={formData.preferredStudyLevel || ''}
              onChange={(e) => updateField('preferredStudyLevel', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="bachelors">Bachelor's</option>
              <option value="masters">Master's</option>
              <option value="phd">PhD</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Target Intake
            </label>
            <select
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground"
              value={formData.targetIntake || ''}
              onChange={(e) => updateField('targetIntake', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="fall_2025">Fall 2025</option>
              <option value="spring_2026">Spring 2026</option>
              <option value="fall_2026">Fall 2026</option>
              <option value="spring_2027">Spring 2027</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Budget Min (USD)
              </label>
              <Input
                type="number"
                min="0"
                value={formData.budgetMin || ''}
                onChange={(e) => updateField('budgetMin', parseFloat(e.target.value))}
                placeholder="20000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Budget Max (USD)
              </label>
              <Input
                type="number"
                min="0"
                value={formData.budgetMax || ''}
                onChange={(e) => updateField('budgetMax', parseFloat(e.target.value))}
                placeholder="50000"
              />
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8 pt-6 border-t border-border">
        <div>
          {step > 1 && (
            <Button variant="outline" onClick={handleBack} disabled={loading}>
              Back
            </Button>
          )}
          {onCancel && step === 1 && (
            <Button variant="outline" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          {step < totalSteps ? (
            <Button onClick={handleNext} disabled={loading}>
              Next
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? 'Saving...' : 'Complete Profile'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
