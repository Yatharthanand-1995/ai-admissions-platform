"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProgram } from '@/lib/api/programs';
import { Program } from '@/types/program';
import {
  Loader2,
  ArrowLeft,
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  GraduationCap,
  Globe,
  Building2,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ProgramDetailPage() {
  const params = useParams();
  const router = useRouter();
  const programId = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProgram();
  }, [programId]);

  const loadProgram = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getProgram(programId);
      setProgram(data);
    } catch (err) {
      console.error('Failed to load program:', err);
      setError('Failed to load program details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: string, currency: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || 'Program not found'}</p>
          <Button onClick={() => router.push('/programs')}>
            Back to Programs
          </Button>
        </div>
      </div>
    );
  }

  const mainCost = program.costs[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/programs')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Programs
          </Button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                {program.university.country.flagEmoji && (
                  <span className="text-3xl">{program.university.country.flagEmoji}</span>
                )}
                <div>
                  <Link
                    href={program.university.website || '#'}
                    target="_blank"
                    className="text-sm text-primary hover:underline"
                  >
                    {program.university.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {program.university.city}, {program.university.country.name}
                    {program.university.ranking && (
                      <span className="ml-2">• Ranked #{program.university.ranking}</span>
                    )}
                  </p>
                </div>
              </div>

              <h1 className="text-3xl font-bold text-foreground mb-2">
                {program.name}
              </h1>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-sm font-medium px-3 py-1 rounded">
                  <GraduationCap className="w-4 h-4" />
                  {program.degree}
                </span>
                <span className="inline-flex items-center gap-1 bg-secondary text-secondary-foreground text-sm px-3 py-1 rounded">
                  {program.field}
                </span>
                {program.isFeatured && (
                  <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 text-sm font-medium px-3 py-1 rounded">
                    <Star className="w-4 h-4 fill-current" />
                    Featured
                  </span>
                )}
              </div>
            </div>

            <Button size="lg" className="hidden md:block">
              Apply Now
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Info */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Quick Information
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium text-foreground">
                      {program.duration} months
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="w-5 h-5 text-primary mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Language</p>
                    <p className="font-medium text-foreground">{program.language}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-primary mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Mode</p>
                    <p className="font-medium text-foreground">
                      {program.deliveryMode}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium text-foreground">
                      {program.university.city}, {program.university.country.code}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overview */}
            {program.overview && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  Overview
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {program.overview}
                </p>
              </div>
            )}

            {/* Curriculum */}
            {program.curriculum && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  Curriculum
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {program.curriculum}
                </p>
              </div>
            )}

            {/* Admission Requirements */}
            {program.admissionRequirements && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  Admission Requirements
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {program.admissionRequirements}
                </p>
              </div>
            )}

            {/* Career Outlook */}
            {program.careerOutlook && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  Career Outlook
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {program.careerOutlook}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tuition & Costs */}
            {mainCost && (
              <div className="bg-card border border-border rounded-lg p-6 sticky top-4">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Tuition & Costs
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Tuition Fee (Annual)
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatCurrency(mainCost.tuitionFee, mainCost.currency)}
                    </p>
                  </div>

                  {mainCost.applicationFee && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Application Fee
                      </p>
                      <p className="text-lg font-semibold text-foreground">
                        {formatCurrency(mainCost.applicationFee, mainCost.currency)}
                      </p>
                    </div>
                  )}

                  {mainCost.livingCostMin && mainCost.livingCostMax && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Living Costs (Annual)
                      </p>
                      <p className="text-lg font-semibold text-foreground">
                        {formatCurrency(mainCost.livingCostMin, mainCost.currency)} -{' '}
                        {formatCurrency(mainCost.livingCostMax, mainCost.currency)}
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    For {mainCost.studentType} students
                  </p>
                </div>

                <Button className="w-full mt-6" size="lg">
                  Apply Now
                </Button>
              </div>
            )}

            {/* Intakes */}
            {program.intakes && program.intakes.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Available Intakes
                </h3>
                <div className="space-y-3">
                  {program.intakes.map((intake) => (
                    <div
                      key={intake.id}
                      className="flex items-center justify-between p-3 bg-secondary/50 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span className="font-medium text-foreground">
                          {intake.season} {intake.year}
                        </span>
                      </div>
                      {intake.isOpen && (
                        <span className="text-xs bg-green-500/10 text-green-600 dark:text-green-500 px-2 py-1 rounded">
                          Open
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
