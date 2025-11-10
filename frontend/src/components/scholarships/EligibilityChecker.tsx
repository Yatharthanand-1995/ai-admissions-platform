'use client';

import { useState } from 'react';
import { scholarshipsApi, EligibilityCheck, EligibilityResult } from '@/lib/api/scholarships';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface EligibilityCheckerProps {
  scholarshipId: string;
}

export function EligibilityChecker({ scholarshipId }: EligibilityCheckerProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [formData, setFormData] = useState<Partial<EligibilityCheck>>({
    scholarshipId,
    gpa: undefined,
    greScore: undefined,
    gmatScore: undefined,
    toeflScore: undefined,
    ieltsScore: undefined,
    nationality: '',
    field: '',
  });

  const handleCheck = async () => {
    setLoading(true);
    try {
      // Filter out undefined/empty values
      const data: EligibilityCheck = {
        scholarshipId,
        ...(formData.gpa && { gpa: formData.gpa }),
        ...(formData.greScore && { greScore: formData.greScore }),
        ...(formData.gmatScore && { gmatScore: formData.gmatScore }),
        ...(formData.toeflScore && { toeflScore: formData.toeflScore }),
        ...(formData.ieltsScore && { ieltsScore: formData.ieltsScore }),
        ...(formData.nationality && { nationality: formData.nationality }),
        ...(formData.field && { field: formData.field }),
      };

      const eligibilityResult = await scholarshipsApi.checkEligibility(data);
      setResult(eligibilityResult);
    } catch (error) {
      console.error('Failed to check eligibility:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Check Your Eligibility</h3>

      {!result ? (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            Enter your information to see if you meet the scholarship requirements.
          </p>

          <div className="space-y-4 mb-6">
            {/* Academic */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  GPA (out of 4.0)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 3.5"
                  value={formData.gpa || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, gpa: e.target.value ? parseFloat(e.target.value) : undefined })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Field of Study
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Computer Science"
                  value={formData.field || ''}
                  onChange={(e) => setFormData({ ...formData, field: e.target.value })}
                />
              </div>
            </div>

            {/* English Tests */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  TOEFL Score
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 100"
                  value={formData.toeflScore || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, toeflScore: e.target.value ? parseInt(e.target.value) : undefined })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  IELTS Score
                </label>
                <Input
                  type="number"
                  step="0.5"
                  placeholder="e.g., 7.0"
                  value={formData.ieltsScore || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, ieltsScore: e.target.value ? parseFloat(e.target.value) : undefined })
                  }
                />
              </div>
            </div>

            {/* Graduate Tests */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  GRE Score
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 320"
                  value={formData.greScore || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, greScore: e.target.value ? parseInt(e.target.value) : undefined })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  GMAT Score
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 700"
                  value={formData.gmatScore || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, gmatScore: e.target.value ? parseInt(e.target.value) : undefined })
                  }
                />
              </div>
            </div>

            {/* Nationality */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Nationality (3-letter code)
              </label>
              <Input
                type="text"
                placeholder="e.g., USA, IND, CAN"
                maxLength={3}
                value={formData.nationality || ''}
                onChange={(e) => setFormData({ ...formData, nationality: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <Button onClick={handleCheck} disabled={loading} className="w-full">
            {loading ? 'Checking...' : 'Check Eligibility'}
          </Button>
        </>
      ) : (
        <>
          {/* Results */}
          <div className="mb-6">
            {/* Eligibility Status */}
            <div
              className={`flex items-center gap-3 p-4 rounded-lg mb-4 ${
                result.eligible
                  ? 'bg-green-500/10 border border-green-500/20'
                  : 'bg-yellow-500/10 border border-yellow-500/20'
              }`}
            >
              {result.eligible ? (
                <CheckCircle2 className="w-8 h-8 text-green-500 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-8 h-8 text-yellow-500 flex-shrink-0" />
              )}
              <div>
                <h4 className="font-semibold text-foreground text-lg">
                  {result.eligible ? 'You appear eligible!' : 'Partially Eligible'}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {result.eligible
                    ? 'You meet all the key requirements for this scholarship.'
                    : 'You meet some requirements, but may need to fulfill additional criteria.'}
                </p>
              </div>
            </div>

            {/* Eligibility Score */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Eligibility Match</span>
                <span className="text-sm font-bold text-primary">{result.score}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-300 ${
                    result.score >= 80
                      ? 'bg-green-500'
                      : result.score >= 50
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  }`}
                  style={{ width: `${result.score}%` }}
                />
              </div>
            </div>

            {/* Matched Criteria */}
            {result.matchedCriteria.length > 0 && (
              <div className="mb-4">
                <h5 className="text-sm font-semibold text-foreground mb-3">Requirements Checked:</h5>
                <div className="space-y-2">
                  {result.matchedCriteria.map((criteria, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 p-3 bg-muted/50 rounded-md"
                    >
                      {criteria.met ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{criteria.criteriaName}</p>
                        <p className="text-xs text-muted-foreground">
                          Your value: <span className="font-medium">{criteria.userValue}</span> | Required:{' '}
                          <span className="font-medium">{criteria.requiredValue}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Criteria */}
            {result.missingCriteria.length > 0 && (
              <div className="mb-4">
                <h5 className="text-sm font-semibold text-foreground mb-3">Missing Information:</h5>
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <ul className="space-y-2">
                    {result.missingCriteria.map((criteria, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                        {criteria}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <Button variant="outline" onClick={() => setResult(null)} className="w-full">
            Check Again
          </Button>
        </>
      )}
    </div>
  );
}
