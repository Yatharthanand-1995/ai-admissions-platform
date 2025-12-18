'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { scholarshipsApi, MatchedScholarship } from '@/lib/api/scholarships';
import { Button } from '@/components/ui/button';
import { RefreshCw, TrendingUp, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { useAuthStore } from '@/store/auth-store';
import Link from 'next/link';

export default function MatchedScholarshipsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  const [matches, setMatches] = useState<MatchedScholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savedScholarshipIds, setSavedScholarshipIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (isAuthenticated) {
      loadMatches();
      loadSavedScholarships();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const data = await scholarshipsApi.getMatchedScholarships(20);
      setMatches(data);
    } catch (error) {
      console.error('Failed to load matched scholarships:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSavedScholarships = async () => {
    try {
      const saved = await scholarshipsApi.getSavedScholarships();
      setSavedScholarshipIds(new Set(saved.map((s) => s.scholarshipId)));
    } catch (error) {
      console.error('Failed to load saved scholarships:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await scholarshipsApi.refreshMatchedScholarships();
      setMatches(data);
    } catch (error) {
      console.error('Failed to refresh matches:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSaveScholarship = async (scholarshipId: string) => {
    try {
      if (savedScholarshipIds.has(scholarshipId)) {
        await scholarshipsApi.removeSavedScholarship(scholarshipId);
        setSavedScholarshipIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(scholarshipId);
          return newSet;
        });
      } else {
        await scholarshipsApi.saveScholarship({ scholarshipId });
        setSavedScholarshipIds((prev) => new Set(prev).add(scholarshipId));
      }
    } catch (error) {
      console.error('Failed to save/unsave scholarship:', error);
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500/10 text-green-500 border-green-500/20';
    if (score >= 60) return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
  };

  const getMatchScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Partial Match';
  };

  const formatAmount = (amount: number, currency: string) => {
    const currencySymbols: Record<string, string> = {
      USD: '$',
      GBP: '£',
      EUR: '€',
      CAD: 'CAD$',
      AUD: 'AUD$',
    };
    return `${currencySymbols[currency] || currency}${amount.toLocaleString()}`;
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Finding your perfect matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-6 h-6 text-primary" />
                <h1 className="text-3xl font-bold text-foreground">Your Matched Scholarships</h1>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                We've analyzed your profile and found scholarships that match your qualifications and preferences.
              </p>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={refreshing}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh Matches'}
            </Button>
          </div>

          {/* Stats */}
          {matches.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{matches.length}</p>
                    <p className="text-sm text-muted-foreground">Total Matches</p>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {matches.filter((m) => m.eligible).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Fully Eligible</p>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {matches.filter((m) => !m.eligible).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Partial Matches</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {matches.length === 0 ? (
          <div className="text-center py-12 bg-card border border-border rounded-lg">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No matches found yet</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
              Complete your profile to get personalized scholarship recommendations based on your qualifications.
            </p>
            <div className="flex gap-3 justify-center">
              <Button asChild>
                <Link href="/profile">Complete Profile</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/scholarships">Browse All Scholarships</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {matches.map((match) => (
              <div
                key={match.scholarship.id}
                className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow"
              >
                {/* Match Score Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">{match.matchScore}%</span>
                      </div>
                      {match.eligible && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span
                        className={`inline-block px-3 py-1 text-xs font-medium rounded-full border ${getMatchScoreColor(match.matchScore)}`}
                      >
                        {getMatchScoreLabel(match.matchScore)}
                      </span>
                      {match.eligible && (
                        <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          You meet all requirements
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleSaveScholarship(match.scholarship.id)}
                    variant={savedScholarshipIds.has(match.scholarship.id) ? 'default' : 'outline'}
                    size="sm"
                  >
                    {savedScholarshipIds.has(match.scholarship.id) ? 'Saved' : 'Save'}
                  </Button>
                </div>

                {/* Scholarship Info */}
                <Link href={`/scholarships/${match.scholarship.id}`}>
                  <h3 className="text-xl font-semibold text-foreground hover:text-primary transition-colors mb-2">
                    {match.scholarship.name}
                  </h3>
                </Link>

                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {match.scholarship.description}
                </p>

                {/* Match Reasons */}
                {match.matchReasons.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-foreground mb-2">Why you're a great match:</p>
                    <div className="flex flex-wrap gap-2">
                      {match.matchReasons.map((reason, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Criteria */}
                {match.missingCriteria.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-yellow-600 dark:text-yellow-500 mb-2">
                      Missing information:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {match.missingCriteria.map((criteria, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 text-xs rounded-full border border-yellow-500/20"
                        >
                          {criteria}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Amount & University */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                      <span className="text-green-500 font-bold">$</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        {formatAmount(match.scholarship.amount, match.scholarship.amountCurrency)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {match.scholarship.amountType === 'full'
                          ? 'Full Funding'
                          : match.scholarship.amountType === 'partial'
                          ? 'Partial Funding'
                          : 'Fixed Amount'}
                      </p>
                    </div>
                  </div>

                  {match.scholarship.university && (
                    <>
                      <div className="w-px h-8 bg-border" />
                      <div className="flex items-center gap-2">
                        <div className="text-muted-foreground">
                          {match.scholarship.university.country.flagEmoji}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{match.scholarship.university.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {match.scholarship.university.city}, {match.scholarship.university.country.name}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
