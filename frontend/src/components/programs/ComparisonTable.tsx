'use client';

import { Program } from '@/types/program';
import { Check, X, ExternalLink, MapPin, DollarSign, Clock, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ComparisonTableProps {
  programs: Program[];
  onRemove?: (programId: string) => void;
}

export function ComparisonTable({ programs, onRemove }: ComparisonTableProps) {
  if (programs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No programs selected for comparison</p>
      </div>
    );
  }

  const formatCurrency = (amount: string | null, currency: string) => {
    if (!amount) return 'N/A';
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const ComparisonRow = ({ label, values }: { label: string; values: (string | null)[] }) => (
    <div className="grid gap-4" style={{ gridTemplateColumns: `200px repeat(${programs.length}, 1fr)` }}>
      <div className="font-medium text-sm text-muted-foreground py-4 border-b border-border">
        {label}
      </div>
      {values.map((value, index) => (
        <div key={index} className="py-4 border-b border-border text-sm">
          {value || 'N/A'}
        </div>
      ))}
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <div className="min-w-full">
        {/* Program Headers */}
        <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: `200px repeat(${programs.length}, 1fr)` }}>
          <div></div>
          {programs.map((program) => (
            <div key={program.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {program.university.country.flagEmoji && (
                      <span className="text-xl">{program.university.country.flagEmoji}</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {program.university.shortName || program.university.name}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm line-clamp-2 mb-2">
                    {program.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    {program.university.city}, {program.university.country.code}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/programs/${program.id}`} className="flex-1">
                  <Button size="sm" variant="outline" className="w-full">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View
                  </Button>
                </Link>
                {onRemove && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRemove(program.id)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Details */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-0">
          {/* Basic Information */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Basic Information</h3>

            <ComparisonRow
              label="Degree Level"
              values={programs.map(p => p.degree)}
            />

            <ComparisonRow
              label="Field of Study"
              values={programs.map(p => p.field)}
            />

            {programs.some(p => p.subField) && (
              <ComparisonRow
                label="Specialization"
                values={programs.map(p => p.subField)}
              />
            )}

            <ComparisonRow
              label="Duration"
              values={programs.map(p => `${p.duration} months`)}
            />

            <ComparisonRow
              label="Delivery Mode"
              values={programs.map(p => p.deliveryMode)}
            />

            <ComparisonRow
              label="Language"
              values={programs.map(p => p.language)}
            />
          </div>

          {/* Costs */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Tuition & Fees</h3>

            <ComparisonRow
              label="Tuition Fee/Year"
              values={programs.map(p => {
                const cost = p.costs[0];
                return cost ? formatCurrency(cost.tuitionFee, cost.currency) : 'N/A';
              })}
            />

            <ComparisonRow
              label="Application Fee"
              values={programs.map(p => {
                const cost = p.costs[0];
                return cost && cost.applicationFee ? formatCurrency(cost.applicationFee, cost.currency) : 'N/A';
              })}
            />

            <ComparisonRow
              label="Living Cost (Est.)"
              values={programs.map(p => {
                const cost = p.costs[0];
                if (!cost || !cost.livingCostMin || !cost.livingCostMax) return 'N/A';
                return `${formatCurrency(cost.livingCostMin, cost.currency)} - ${formatCurrency(cost.livingCostMax, cost.currency)}`;
              })}
            />
          </div>

          {/* Intakes */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Available Intakes</h3>

            <ComparisonRow
              label="Next Intake"
              values={programs.map(p => {
                const intake = p.intakes[0];
                return intake ? `${intake.season} ${intake.year}` : 'N/A';
              })}
            />

            <ComparisonRow
              label="All Intakes"
              values={programs.map(p => {
                return p.intakes.length > 0
                  ? p.intakes.map(i => `${i.season} ${i.year}`).join(', ')
                  : 'N/A';
              })}
            />
          </div>

          {/* University */}
          <div>
            <h3 className="text-sm font-semibold mb-4 text-foreground">University Information</h3>

            <ComparisonRow
              label="University"
              values={programs.map(p => p.university.name)}
            />

            <ComparisonRow
              label="Location"
              values={programs.map(p => {
                const parts = [p.university.city];
                if (p.university.state) parts.push(p.university.state);
                parts.push(p.university.country.name);
                return parts.join(', ');
              })}
            />

            {programs.some(p => p.university.ranking) && (
              <ComparisonRow
                label="World Ranking"
                values={programs.map(p => p.university.ranking ? `#${p.university.ranking}` : 'N/A')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
