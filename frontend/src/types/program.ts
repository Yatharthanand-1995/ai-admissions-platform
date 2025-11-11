export interface Country {
  id: string;
  name: string;
  code: string;
  code3: string;
  region: string;
  flagEmoji: string | null;
  currency: string;
  language: string;
  isPopular: boolean;
}

export interface University {
  id: string;
  name: string;
  shortName: string | null;
  city: string;
  state: string | null;
  website: string | null;
  ranking: number | null;
  description: string | null;
  country: Country;
}

export interface ProgramCost {
  id: string;
  tuitionFee: string;
  currency: string;
  applicationFee: string | null;
  livingCostMin: string | null;
  livingCostMax: string | null;
  studentType: string;
}

export interface ProgramIntake {
  id: string;
  season: string;
  year: number;
  month: number;
  startDate: string;
  isOpen: boolean;
}

export interface Program {
  id: string;
  name: string;
  degree: string;
  field: string;
  subField: string | null;
  duration: number;
  description: string | null;
  overview: string | null;
  curriculum: string | null;
  admissionRequirements: string | null;
  careerOutlook: string | null;
  language: string;
  deliveryMode: string;
  isPopular: boolean;
  isFeatured: boolean;
  viewCount: number;
  university: University;
  costs: ProgramCost[];
  intakes: ProgramIntake[];
}

export interface ProgramsResponse {
  success: boolean;
  data: Program[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
