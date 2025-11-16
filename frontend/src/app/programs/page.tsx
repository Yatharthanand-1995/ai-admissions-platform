"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ProgramCard } from '@/components/programs/ProgramCard';
import { ProgramFilters } from '@/components/programs/ProgramFilters';
import { getPrograms } from '@/lib/api/programs';
import { Program } from '@/types/program';
import { Loader2, ChevronLeft, ChevronRight, GitCompare, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/layout/Navbar';

function ProgramsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    country: searchParams.get('country') || '',
    degree: searchParams.get('degree') || '',
    field: searchParams.get('field') || '',
    sortBy: searchParams.get('sortBy') || 'popular',
  });

  const currentPage = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    loadPrograms();
  }, [searchParams]);

  const loadPrograms = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getPrograms({
        ...filters,
        page: currentPage,
        limit: 20,
      });

      setPrograms(response.data);
      setMeta(response.meta);
    } catch (err) {
      console.error('Failed to load programs:', err);
      setError('Failed to load programs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Update URL params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set('page', '1'); // Reset to page 1 on filter change

    router.push(`/programs?${params.toString()}`);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      search: '',
      country: '',
      degree: '',
      field: '',
      sortBy: 'popular',
    };
    setFilters(clearedFilters);
    router.push('/programs?sortBy=popular');
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(newPage));
    router.push(`/programs?${params.toString()}`);
  };

  const handleToggleCompare = (programId: string) => {
    setSelectedPrograms(prev => {
      if (prev.includes(programId)) {
        return prev.filter(id => id !== programId);
      } else if (prev.length < 5) {
        return [...prev, programId];
      }
      return prev;
    });
  };

  const handleCompare = () => {
    if (selectedPrograms.length >= 2) {
      router.push(`/programs/compare?ids=${selectedPrograms.join(',')}`);
    }
  };

  const handleClearSelection = () => {
    setSelectedPrograms([]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Explore Programs
          </h1>
          <p className="text-muted-foreground">
            Find your perfect program from top universities worldwide
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <ProgramFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
        />

        {/* Results Count */}
        {!loading && (
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              Found <span className="font-semibold text-foreground">{meta.total}</span> programs
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {/* Programs Grid */}
        {!loading && !error && (
          <>
            {programs.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg mb-2">
                  No programs found
                </p>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filters
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {programs.map((program) => (
                  <ProgramCard
                    key={program.id}
                    program={program}
                    showCompareCheckbox={true}
                    isSelected={selectedPrograms.includes(program.id)}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                    const pageNum = currentPage <= 3
                      ? i + 1
                      : currentPage >= meta.totalPages - 2
                      ? meta.totalPages - 4 + i
                      : currentPage - 2 + i;

                    if (pageNum < 1 || pageNum > meta.totalPages) return null;

                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === meta.totalPages}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Compare Bar */}
      {selectedPrograms.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <GitCompare className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">
                  {selectedPrograms.length} program{selectedPrograms.length !== 1 ? 's' : ''} selected
                </span>
                {selectedPrograms.length < 2 && (
                  <span className="text-xs text-muted-foreground">
                    (Select at least 2 to compare)
                  </span>
                )}
                {selectedPrograms.length === 5 && (
                  <span className="text-xs text-muted-foreground">
                    (Maximum 5 programs)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearSelection}
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear
                </Button>
                <Button
                  size="sm"
                  onClick={handleCompare}
                  disabled={selectedPrograms.length < 2}
                >
                  Compare Programs
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProgramsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground">Loading programs...</p>
          </div>
        </div>
      }
    >
      <ProgramsContent />
    </Suspense>
  );
}
