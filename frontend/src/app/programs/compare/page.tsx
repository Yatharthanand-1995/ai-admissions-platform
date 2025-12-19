'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { comparePrograms } from '@/lib/api/programs';
import { ComparisonTable } from '@/components/programs/ComparisonTable';
import { Program } from '@/types/program';
import { Button } from '@/components/ui/button';
import { ArrowLeft, X } from 'lucide-react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';

function ComparisonContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPrograms = async () => {
      setLoading(true);
      setError(null);

      try {
        // Get program IDs from URL query params
        const idsParam = searchParams.get('ids');
        if (!idsParam) {
          setError('No programs selected for comparison');
          setLoading(false);
          return;
        }

        const programIds = idsParam.split(',').filter(id => id.trim());

        if (programIds.length < 2) {
          setError('Please select at least 2 programs to compare');
          setLoading(false);
          return;
        }

        if (programIds.length > 5) {
          setError('You can compare up to 5 programs at a time');
          setLoading(false);
          return;
        }

        const fetchedPrograms = await comparePrograms(programIds);
        setPrograms(fetchedPrograms);
      } catch (err: any) {
        console.error('Failed to load programs for comparison:', err);
        setError(err?.response?.data?.message || err?.message || 'Failed to load programs');
      } finally {
        setLoading(false);
      }
    };

    loadPrograms();
  }, [searchParams]);

  const handleRemoveProgram = (programId: string) => {
    const idsParam = searchParams.get('ids') || '';
    const programIds = idsParam.split(',').filter(id => id.trim() && id !== programId);

    if (programIds.length < 2) {
      router.push('/programs');
      return;
    }

    router.push(`/programs/compare?ids=${programIds.join(',')}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Loading program comparison...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 mb-4">
            <h2 className="text-lg font-semibold text-destructive mb-2">Failed to Load Comparison</h2>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Link href="/programs">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Programs
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/programs">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Compare Programs</h1>
                <p className="text-sm text-muted-foreground">
                  Comparing {programs.length} program{programs.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="container mx-auto px-4 py-8">
        <ComparisonTable programs={programs} onRemove={handleRemoveProgram} />
      </div>
    </div>
  );
}

export default function CompareProgramsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground">Loading comparison...</p>
          </div>
        </div>
      }
    >
      <ComparisonContent />
    </Suspense>
  );
}
