'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  Target,
  TrendingDown,
  MapPin,
  Calendar,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookmarkPlus
} from 'lucide-react';
import DocumentChecklist from './DocumentChecklist';
import type { ProgramRecommendation } from '@/lib/api/programs';

interface RecommendationCardProps {
  recommendation: ProgramRecommendation;
  onSave?: (programId: string) => void;
}

export default function RecommendationCard({ recommendation, onSave }: RecommendationCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { program, matchScore, matchCategory, matchReasons, missingRequirements } = recommendation;

  const getCategoryInfo = (category: string) => {
    switch (category) {
      case 'reach':
        return {
          icon: <TrendingUp className="h-4 w-4" />,
          label: 'Reach',
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          description: 'Ambitious choice - requires strong application',
        };
      case 'target':
        return {
          icon: <Target className="h-4 w-4" />,
          label: 'Target',
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          description: 'Good fit - solid chance of acceptance',
        };
      case 'safety':
        return {
          icon: <TrendingDown className="h-4 w-4" />,
          label: 'Safety',
          color: 'bg-green-100 text-green-800 border-green-200',
          description: 'Strong match - high acceptance probability',
        };
      default:
        return {
          icon: <Target className="h-4 w-4" />,
          label: 'Target',
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          description: 'Good match',
        };
    }
  };

  const categoryInfo = getCategoryInfo(matchCategory);
  const matchColor = matchScore >= 80 ? 'bg-green-600' : matchScore >= 60 ? 'bg-blue-600' : 'bg-orange-600';

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge className={`${categoryInfo.color} border`}>
                <span className="flex items-center gap-1">
                  {categoryInfo.icon}
                  {categoryInfo.label}
                </span>
              </Badge>
              <Badge variant="outline">{program.degree}</Badge>
            </div>
            <CardTitle className="text-xl mb-1">
              <Link
                href={`/programs/${program.id}`}
                className="hover:text-blue-600 transition-colors"
              >
                {program.name}
              </Link>
            </CardTitle>
            <CardDescription className="flex items-center gap-4 text-sm">
              <span className="font-medium">{program.university.name}</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {program.university.city}, {program.university.country.name}
              </span>
            </CardDescription>
          </div>

          {/* Match Score Circle */}
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  className="text-gray-200"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 36}`}
                  strokeDashoffset={`${2 * Math.PI * 36 * (1 - matchScore / 100)}`}
                  className={matchColor}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold">{matchScore}</span>
              </div>
            </div>
            <span className="text-xs text-gray-600 mt-1">Match Score</span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Quick Info */}
        <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
          {program.costs && program.costs[0] && (
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-xs text-gray-600">Tuition</p>
                <p className="text-sm font-semibold">
                  {program.costs[0].currency} {parseFloat(program.costs[0].tuitionFee).toLocaleString()}
                </p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-600" />
            <div>
              <p className="text-xs text-gray-600">Duration</p>
              <p className="text-sm font-semibold">{program.duration} months</p>
            </div>
          </div>
          {program.university.ranking && (
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-xs text-gray-600">Ranking</p>
                <p className="text-sm font-semibold">#{program.university.ranking}</p>
              </div>
            </div>
          )}
        </div>

        {/* Match Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Match</span>
            <span className="text-sm text-gray-600">{matchScore}%</span>
          </div>
          <Progress value={matchScore} className="h-2" />
          <p className="text-xs text-gray-600 mt-1">{categoryInfo.description}</p>
        </div>

        {/* Match Reasons */}
        <div className="space-y-2 mb-4">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            Why You Match ({matchReasons.length} reasons)
          </h4>
          <div className="space-y-1">
            {matchReasons.slice(0, showDetails ? undefined : 3).map((reason, index) => (
              <div key={index} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Missing Requirements */}
        {missingRequirements.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              Areas to Improve ({missingRequirements.length})
            </h4>
            <div className="space-y-1">
              {missingRequirements.slice(0, showDetails ? undefined : 2).map((req, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-orange-600 mt-0.5">!</span>
                  <span>{req}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expandable Details */}
        {showDetails && (
          <div className="mt-4 pt-4 border-t space-y-4">
            {/* Program Description */}
            {program.description && (
              <div>
                <h4 className="text-sm font-semibold mb-2">About the Program</h4>
                <p className="text-sm text-gray-700">{program.description}</p>
              </div>
            )}

            {/* Document Checklist */}
            <DocumentChecklist
              documents={[
                "Bachelor's Degree Transcripts",
                'English Proficiency Test Score (IELTS/TOEFL)',
                'GRE/GMAT Score (if required)',
                'Statement of Purpose',
                'Letters of Recommendation (2-3)',
                'Resume/CV',
                'Passport Copy',
                'Financial Documents',
              ]}
              programName={program.name}
              deadline={program.intakes?.[0]?.deadlines?.[0]?.deadline}
            />
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between bg-gray-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center gap-1"
        >
          {showDetails ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Show Less
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              Show More Details
            </>
          )}
        </Button>

        <div className="flex items-center gap-2">
          {onSave && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSave(program.id)}
              className="flex items-center gap-1"
            >
              <BookmarkPlus className="h-4 w-4" />
              Save Program
            </Button>
          )}
          <Button asChild size="sm">
            <Link href={`/programs/${program.id}`} className="flex items-center gap-1">
              View Details
              <ExternalLink className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
