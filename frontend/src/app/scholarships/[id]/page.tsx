'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { scholarshipsApi, Scholarship } from '@/lib/api/scholarships';
import { EligibilityChecker } from '@/components/scholarships/EligibilityChecker';
import { Button } from '@/components/ui/button';
import {
  Building2,
  MapPin,
  DollarSign,
  Calendar,
  Award,
  FileText,
  ExternalLink,
  CheckCircle2,
  Clock,
  Mail,
  ArrowLeft,
  Bookmark,
} from 'lucide-react';
import Link from 'next/link';

export default function ScholarshipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const scholarshipId = params.id as string;

  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (scholarshipId) {
      loadScholarship();
      checkIfSaved();
    }
  }, [scholarshipId]);

  const loadScholarship = async () => {
    setLoading(true);
    try {
      const data = await scholarshipsApi.getScholarship(scholarshipId);
      setScholarship(data);
    } catch (error) {
      console.error('Failed to load scholarship:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkIfSaved = async () => {
    try {
      const saved = await scholarshipsApi.getSavedScholarships();
      setIsSaved(saved.some((s) => s.scholarshipId === scholarshipId));
    } catch (error) {
      console.error('Failed to check saved status:', error);
    }
  };

  const handleSaveToggle = async () => {
    setSaving(true);
    try {
      if (isSaved) {
        await scholarshipsApi.removeSavedScholarship(scholarshipId);
        setIsSaved(false);
      } else {
        await scholarshipsApi.saveScholarship({ scholarshipId });
        setIsSaved(true);
      }
    } catch (error) {
      console.error('Failed to save/unsave scholarship:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Loading scholarship details...</p>
        </div>
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Scholarship not found</h2>
          <p className="text-muted-foreground mb-4">The scholarship you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/scholarships')}>Browse Scholarships</Button>
        </div>
      </div>
    );
  }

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              {scholarship.isFeatured && (
                <span className="inline-block px-3 py-1 bg-yellow-500/10 text-yellow-500 text-sm font-medium rounded-full border border-yellow-500/20 mb-3">
                  Featured Scholarship
                </span>
              )}
              <h1 className="text-3xl font-bold text-foreground mb-3">{scholarship.name}</h1>

              {scholarship.university && (
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Building2 className="w-5 h-5" />
                  <span className="font-medium text-lg">{scholarship.university.name}</span>
                  {scholarship.university.country && (
                    <>
                      <span>•</span>
                      <MapPin className="w-4 h-4" />
                      <span>
                        {scholarship.university.country.flagEmoji} {scholarship.university.city},{' '}
                        {scholarship.university.country.name}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <Button onClick={handleSaveToggle} disabled={saving} variant={isSaved ? 'default' : 'outline'}>
              <Bookmark className={`w-4 h-4 mr-2 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Facts */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Quick Facts</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Award Amount</p>
                    <p className="text-lg font-bold text-foreground">
                      {formatAmount(scholarship.amount, scholarship.amountCurrency)}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{scholarship.amountType} funding</p>
                  </div>
                </div>

                {scholarship.applicationDeadline && (
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-purple-500/10 rounded-lg">
                      <Calendar className="w-6 h-6 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Application Deadline</p>
                      <p className="text-lg font-bold text-foreground">{formatDate(scholarship.applicationDeadline)}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <Award className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Provider</p>
                    <p className="text-lg font-bold text-foreground capitalize">{scholarship.provider}</p>
                    <p className="text-xs text-muted-foreground capitalize">{scholarship.type} scholarship</p>
                  </div>
                </div>

                {scholarship.numberOfAwards && (
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-yellow-500/10 rounded-lg">
                      <Award className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Awards Available</p>
                      <p className="text-lg font-bold text-foreground">{scholarship.numberOfAwards}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">About This Scholarship</h2>
              <p className="text-muted-foreground whitespace-pre-line">{scholarship.description}</p>
            </div>

            {/* Eligibility Criteria */}
            {scholarship.eligibilityCriteria && scholarship.eligibilityCriteria.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Eligibility Requirements</h2>
                <div className="space-y-3">
                  {scholarship.eligibilityCriteria.map((criteria, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-md">
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{criteria.criteriaName}</p>
                        {criteria.description && <p className="text-sm text-muted-foreground mt-1">{criteria.description}</p>}
                        {criteria.criteriaValue && (
                          <p className="text-sm text-muted-foreground mt-1">
                            Required: {criteria.operator} {criteria.criteriaValue}
                          </p>
                        )}
                      </div>
                      {criteria.isRequired && (
                        <span className="px-2 py-1 bg-red-500/10 text-red-500 text-xs font-medium rounded">
                          Required
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Application Process */}
            {scholarship.applicationProcess && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Application Process</h2>
                <p className="text-muted-foreground whitespace-pre-line">{scholarship.applicationProcess}</p>
              </div>
            )}

            {/* Documents Required */}
            {scholarship.documentsRequired && scholarship.documentsRequired.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Required Documents</h2>
                <ul className="space-y-2">
                  {scholarship.documentsRequired.map((doc, index) => (
                    <li key={index} className="flex items-center gap-2 text-muted-foreground">
                      <FileText className="w-4 h-4 text-primary" />
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Renewal Info */}
            {scholarship.renewable && scholarship.renewalCriteria && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-green-500" />
                  Renewable Scholarship
                </h2>
                <p className="text-muted-foreground">{scholarship.renewalCriteria}</p>
              </div>
            )}

            {/* Contact */}
            {scholarship.contactEmail && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Contact Information</h2>
                <a
                  href={`mailto:${scholarship.contactEmail}`}
                  className="flex items-center gap-2 text-primary hover:underline"
                >
                  <Mail className="w-4 h-4" />
                  {scholarship.contactEmail}
                </a>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Apply Button */}
            {scholarship.applicationUrl && (
              <div className="bg-card border border-border rounded-lg p-6">
                <a href={scholarship.applicationUrl} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full" size="lg">
                    <ExternalLink className="w-5 h-5 mr-2" />
                    Apply Now
                  </Button>
                </a>
                <p className="text-xs text-muted-foreground text-center mt-3">
                  Opens official application website
                </p>
              </div>
            )}

            {/* Eligibility Checker */}
            <EligibilityChecker scholarshipId={scholarshipId} />

            {/* University Link */}
            {scholarship.university && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">About the University</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {scholarship.university.name} is located in {scholarship.university.city},{' '}
                  {scholarship.university.country?.name}.
                </p>
                <Link href={`/universities/${scholarship.university.id}`}>
                  <Button variant="outline" className="w-full">
                    View University
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
