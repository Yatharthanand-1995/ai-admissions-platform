import Link from 'next/link';
import { Program } from '@/types/program';
import { MapPin, Clock, DollarSign, Calendar } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

interface ProgramCardProps {
  program: Program;
  showCompareCheckbox?: boolean;
  isSelected?: boolean;
  onToggleCompare?: (programId: string) => void;
}

export function ProgramCard({
  program,
  showCompareCheckbox = false,
  isSelected = false,
  onToggleCompare
}: ProgramCardProps) {
  const formatCurrency = (amount: string, currency: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const mainCost = program.costs[0];
  const nextIntake = program.intakes[0];

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleCompare) {
      onToggleCompare(program.id);
    }
  };

  return (
    <div className="relative">
      <Link href={`/programs/${program.id}`}>
        <div className="group bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-200 hover:border-primary/50 cursor-pointer">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {program.university.country.flagEmoji && (
                  <span className="text-2xl">
                    {program.university.country.flagEmoji}
                  </span>
                )}
                <span className="text-sm text-muted-foreground">
                  {program.university.shortName || program.university.name}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                {program.name}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {showCompareCheckbox && (
                <div
                  onClick={handleCheckboxClick}
                  className="flex items-center justify-center w-8 h-8 rounded hover:bg-accent transition-colors"
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onToggleCompare?.(program.id)}
                  />
                </div>
              )}
              {program.isFeatured && (
                <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded">
                  Featured
                </span>
              )}
            </div>
          </div>

        {/* Details */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {program.description}
        </p>

        {/* Meta Info Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground">
              {program.university.city}, {program.university.country.code}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground">
              {program.duration} months
            </span>
          </div>

          {mainCost && (
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground font-medium">
                {formatCurrency(mainCost.tuitionFee, mainCost.currency)}/year
              </span>
            </div>
          )}

          {nextIntake && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground">
                {nextIntake.season} {nextIntake.year}
              </span>
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          <span className="inline-block bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded">
            {program.degree}
          </span>
          <span className="inline-block bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded">
            {program.field}
          </span>
          {program.deliveryMode !== 'On-campus' && (
            <span className="inline-block bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded">
              {program.deliveryMode}
            </span>
          )}
        </div>
        </div>
      </Link>
    </div>
  );
}
