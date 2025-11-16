'use client';

import { useEffect, useState } from 'react';
import { scholarshipsApi, Scholarship, ScholarshipQuery } from '@/lib/api/scholarships';
import { ScholarshipCard } from '@/components/scholarships/ScholarshipCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, X } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';

export default function ScholarshipsPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedScholarshipIds, setSavedScholarshipIds] = useState<Set<string>>(new Set());

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('');
  const [amountTypeFilter, setAmountTypeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadScholarships();
    loadSavedScholarships();
  }, [page, searchQuery, typeFilter, providerFilter, amountTypeFilter]);

  const loadScholarships = async () => {
    setLoading(true);
    try {
      const query: ScholarshipQuery = {
        page,
        limit: 12,
        sortBy: 'name',
        sortOrder: 'asc',
      };

      if (searchQuery) query.search = searchQuery;
      if (typeFilter) query.type = typeFilter;
      if (providerFilter) query.provider = providerFilter;
      if (amountTypeFilter) query.amountType = amountTypeFilter;

      const result = await scholarshipsApi.getScholarships(query);
      setScholarships(result.data);
      setTotalPages(result.meta.totalPages);
      setTotal(result.meta.total);
    } catch (error) {
      console.error('Failed to load scholarships:', error);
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('');
    setProviderFilter('');
    setAmountTypeFilter('');
    setPage(1);
  };

  const hasActiveFilters = searchQuery || typeFilter || providerFilter || amountTypeFilter;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Scholarship Discovery</h1>
          <p className="text-muted-foreground">
            Explore {total} scholarships from top universities worldwide
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search scholarships by name, description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit">Search</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
            {hasActiveFilters && (
              <Button type="button" variant="ghost" onClick={clearFilters}>
                <X className="w-4 h-4 mr-2" />
                Clear
              </Button>
            )}
          </form>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-card border border-border rounded-lg p-4 mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Scholarship Type
                  </label>
                  <select
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="merit">Merit-based</option>
                    <option value="need-based">Need-based</option>
                    <option value="athletic">Athletic</option>
                    <option value="diversity">Diversity</option>
                    <option value="country-specific">Country-specific</option>
                  </select>
                </div>

                {/* Provider Filter */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Provider
                  </label>
                  <select
                    value={providerFilter}
                    onChange={(e) => {
                      setProviderFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm"
                  >
                    <option value="">All Providers</option>
                    <option value="university">University</option>
                    <option value="government">Government</option>
                    <option value="private">Private</option>
                  </select>
                </div>

                {/* Amount Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Funding Type
                  </label>
                  <select
                    value={amountTypeFilter}
                    onChange={(e) => {
                      setAmountTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm"
                  >
                    <option value="">All Funding Types</option>
                    <option value="full">Full Funding</option>
                    <option value="partial">Partial Funding</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-muted-foreground">Loading scholarships...</span>
          </div>
        ) : scholarships.length === 0 ? (
          <div className="text-center py-12 bg-card border border-border rounded-lg">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No scholarships found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your filters or search query
            </p>
            {hasActiveFilters && (
              <Button onClick={clearFilters}>Clear Filters</Button>
            )}
          </div>
        ) : (
          <>
            {/* Scholarship Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {scholarships.map((scholarship) => (
                <ScholarshipCard
                  key={scholarship.id}
                  scholarship={scholarship}
                  onSave={handleSaveScholarship}
                  isSaved={savedScholarshipIds.has(scholarship.id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
