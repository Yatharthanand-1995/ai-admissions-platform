'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getRecommendedPrograms, type ProgramRecommendation } from '@/lib/api/programs';
import RecommendationCard from '@/components/recommendations/RecommendationCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  TrendingUp,
  Target,
  TrendingDown,
  Loader2,
  AlertCircle,
  Filter,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function RecommendationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<ProgramRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'reach' | 'target' | 'safety'>('all');

  useEffect(() => {
    if (user) {
      fetchRecommendations();
    }
  }, [user]);

  async function fetchRecommendations() {
    setLoading(true);
    setError(null);
    try {
      const data = await getRecommendedPrograms({ limit: 20 });
      setRecommendations(data);
    } catch (err: any) {
      console.error('Failed to fetch recommendations:', err);
      if (err.response?.status === 404 || err.message?.includes('profile')) {
        setError('Please complete your profile to get personalized recommendations.');
      } else {
        setError('Failed to load recommendations. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  const filteredRecommendations =
    filter === 'all'
      ? recommendations
      : recommendations.filter((r) => r.matchCategory === filter);

  const stats = {
    total: recommendations.length,
    reach: recommendations.filter((r) => r.matchCategory === 'reach').length,
    target: recommendations.filter((r) => r.matchCategory === 'target').length,
    safety: recommendations.filter((r) => r.matchCategory === 'safety').length,
    avgMatch: recommendations.length
      ? Math.round(recommendations.reduce((sum, r) => sum + r.matchScore, 0) / recommendations.length)
      : 0,
  };

  if (loading) {
    return (
      <div className="container mx-auto py-16">
        <div className="flex flex-col items-center justify-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-lg text-gray-600">Analyzing your profile and finding perfect matches...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-16">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <AlertCircle className="h-16 w-16 text-orange-600" />
            <h2 className="text-2xl font-bold text-center">Profile Required</h2>
            <p className="text-gray-600 text-center">{error}</p>
            <Button onClick={() => router.push('/profile')} size="lg" className="mt-4">
              Complete Your Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="h-8 w-8 text-blue-600" />
          <h1 className="text-4xl font-bold">Your Personalized Recommendations</h1>
        </div>
        <p className="text-lg text-gray-600">
          Programs matched to your profile, goals, and qualifications
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800 mb-1">Total Matches</p>
                <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <Sparkles className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-800 mb-1">Reach</p>
                <p className="text-3xl font-bold text-orange-900">{stats.reach}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800 mb-1">Target</p>
                <p className="text-3xl font-bold text-blue-900">{stats.target}</p>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-800 mb-1">Safety</p>
                <p className="text-3xl font-bold text-green-900">{stats.safety}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800 mb-1">Avg. Match</p>
                <p className="text-3xl font-bold text-purple-900">{stats.avgMatch}%</p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Filter by category:</span>
          <div className="flex gap-2">
            <Badge
              variant={filter === 'all' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setFilter('all')}
            >
              All ({stats.total})
            </Badge>
            <Badge
              variant={filter === 'reach' ? 'default' : 'outline'}
              className="cursor-pointer bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200"
              onClick={() => setFilter('reach')}
            >
              Reach ({stats.reach})
            </Badge>
            <Badge
              variant={filter === 'target' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setFilter('target')}
            >
              Target ({stats.target})
            </Badge>
            <Badge
              variant={filter === 'safety' ? 'default' : 'outline'}
              className="cursor-pointer bg-green-100 text-green-800 hover:bg-green-200 border-green-200"
              onClick={() => setFilter('safety')}
            >
              Safety ({stats.safety})
            </Badge>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchRecommendations}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Recommendations
        </Button>
      </div>

      {/* Recommendations List */}
      {filteredRecommendations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg text-gray-600">No {filter !== 'all' ? filter : ''} matches found.</p>
            {filter !== 'all' && (
              <Button variant="link" onClick={() => setFilter('all')} className="mt-2">
                View all recommendations
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {filteredRecommendations.map((recommendation) => (
            <RecommendationCard key={recommendation.programId} recommendation={recommendation} />
          ))}
        </div>
      )}

      {/* Info Box */}
      <Card className="mt-8 bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            How Recommendations Work
          </h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-700">
            <div>
              <p className="font-medium text-blue-900 mb-1">Match Score</p>
              <p>Based on academic profile (40%), test scores (30%), budget (15%), and preferences (15%)</p>
            </div>
            <div>
              <p className="font-medium text-blue-900 mb-1">Categories</p>
              <p>
                <strong>Reach:</strong> Ambitious, <strong>Target:</strong> Good fit,{' '}
                <strong>Safety:</strong> High chance
              </p>
            </div>
            <div>
              <p className="font-medium text-blue-900 mb-1">Updated Regularly</p>
              <p>Recommendations refresh as you update your profile and scores</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
