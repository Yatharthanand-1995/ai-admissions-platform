'use client';

import { Scholarship } from '@/lib/api/scholarships';
import { Button } from '@/components/ui/button';
import { MapPin, DollarSign, Calendar, Award, ExternalLink, Building2 } from 'lucide-react';
import Link from 'next/link';

interface ScholarshipCardProps {
  scholarship: Scholarship;
  onSave?: (scholarshipId: string) => void;
  isSaved?: boolean;
}

export function ScholarshipCard({ scholarship, onSave, isSaved = false }: ScholarshipCardProps) {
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

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      merit: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      'need-based': 'bg-green-500/10 text-green-500 border-green-500/20',
      athletic: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
      diversity: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
      'country-specific': 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    return colors[type] || 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  };

  const getAmountTypeLabel = (amountType: string) => {
    const labels: Record<string, string> = {
      full: 'Full Funding',
      partial: 'Partial Funding',
      fixed: 'Fixed Amount',
    };
    return labels[amountType] || amountType;
  };

  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline);
    const now = new Date();
    const daysUntil = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntil < 0) {
      return { text: 'Deadline passed', color: 'text-red-500' };
    } else if (daysUntil < 30) {
      return { text: `${daysUntil} days left`, color: 'text-red-500' };
    } else if (daysUntil < 60) {
      return { text: `${daysUntil} days left`, color: 'text-yellow-500' };
    } else {
      return { text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), color: 'text-muted-foreground' };
    }
  };

  const deadline = scholarship.applicationDeadline ? formatDeadline(scholarship.applicationDeadline) : null;

  return (
    <div className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {scholarship.isFeatured && (
              <span className="px-2 py-1 bg-yellow-500/10 text-yellow-500 text-xs font-medium rounded-full border border-yellow-500/20">
                Featured
              </span>
            )}
            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTypeColor(scholarship.type)}`}>
              {scholarship.type.replace('-', ' ')}
            </span>
          </div>
          <Link href={`/scholarships/${scholarship.id}`}>
            <h3 className="text-lg font-semibold text-foreground hover:text-primary transition-colors line-clamp-2">
              {scholarship.name}
            </h3>
          </Link>
        </div>
      </div>

      {/* University */}
      {scholarship.university && (
        <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
          <Building2 className="w-4 h-4" />
          <span className="font-medium">{scholarship.university.name}</span>
          {scholarship.university.country && (
            <>
              <span>•</span>
              <div className="flex items-center gap-1">
                {scholarship.university.country.flagEmoji && (
                  <span className="text-base">{scholarship.university.country.flagEmoji}</span>
                )}
                <span>{scholarship.university.city}, {scholarship.university.country.name}</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{scholarship.description}</p>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Amount */}
        <div className="flex items-center gap-2 text-sm">
          <DollarSign className="w-4 h-4 text-green-500" />
          <div>
            <p className="font-semibold text-foreground">{formatAmount(scholarship.amount, scholarship.amountCurrency)}</p>
            <p className="text-xs text-muted-foreground">{getAmountTypeLabel(scholarship.amountType)}</p>
          </div>
        </div>

        {/* Provider */}
        <div className="flex items-center gap-2 text-sm">
          <Award className="w-4 h-4 text-blue-500" />
          <div>
            <p className="font-semibold text-foreground capitalize">{scholarship.provider}</p>
            <p className="text-xs text-muted-foreground">Provider</p>
          </div>
        </div>

        {/* Deadline */}
        {scholarship.applicationDeadline && deadline && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-purple-500" />
            <div>
              <p className={`font-semibold ${deadline.color}`}>{deadline.text}</p>
              <p className="text-xs text-muted-foreground">Deadline</p>
            </div>
          </div>
        )}

        {/* Number of Awards */}
        {scholarship.numberOfAwards && (
          <div className="flex items-center gap-2 text-sm">
            <Award className="w-4 h-4 text-yellow-500" />
            <div>
              <p className="font-semibold text-foreground">{scholarship.numberOfAwards}</p>
              <p className="text-xs text-muted-foreground">Awards available</p>
            </div>
          </div>
        )}
      </div>

      {/* Eligibility Preview */}
      {scholarship.eligibilityCriteria && scholarship.eligibilityCriteria.length > 0 && (
        <div className="mb-4 p-3 bg-muted/50 rounded-md">
          <p className="text-xs font-medium text-muted-foreground mb-2">Key Requirements:</p>
          <div className="flex flex-wrap gap-2">
            {scholarship.eligibilityCriteria.slice(0, 3).map((criteria, index) => (
              <span
                key={index}
                className="text-xs px-2 py-1 bg-background border border-border rounded-full"
              >
                {criteria.criteriaName}
                {criteria.criteriaValue && criteria.operator === '>=' && ` ≥ ${criteria.criteriaValue}`}
              </span>
            ))}
            {scholarship.eligibilityCriteria.length > 3 && (
              <span className="text-xs text-muted-foreground">+{scholarship.eligibilityCriteria.length - 3} more</span>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <Link href={`/scholarships/${scholarship.id}`} className="flex-1">
          <Button variant="default" className="w-full">
            View Details
          </Button>
        </Link>
        {onSave && (
          <Button
            variant={isSaved ? 'outline' : 'outline'}
            onClick={() => onSave(scholarship.id)}
            className={isSaved ? 'border-primary text-primary' : ''}
          >
            {isSaved ? 'Saved' : 'Save'}
          </Button>
        )}
      </div>

      {/* Application Link */}
      {scholarship.applicationUrl && (
        <a
          href={scholarship.applicationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 mt-3 text-sm text-primary hover:underline"
        >
          <ExternalLink className="w-4 h-4" />
          Apply on official website
        </a>
      )}
    </div>
  );
}
