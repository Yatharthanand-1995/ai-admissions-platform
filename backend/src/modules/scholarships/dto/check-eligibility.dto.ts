import { IsString, IsOptional, IsNumber, IsArray } from 'class-validator';

export class CheckEligibilityDto {
  @IsString()
  scholarshipId: string;

  @IsOptional()
  @IsNumber()
  gpa?: number;

  @IsOptional()
  @IsNumber()
  gpaScale?: number;

  @IsOptional()
  @IsNumber()
  greScore?: number;

  @IsOptional()
  @IsNumber()
  gmatScore?: number;

  @IsOptional()
  @IsNumber()
  toeflScore?: number;

  @IsOptional()
  @IsNumber()
  ieltsScore?: number;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsString()
  field?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  @IsOptional()
  @IsNumber()
  householdIncome?: number;
}

export interface EligibilityResult {
  eligible: boolean;
  matchedCriteria: {
    criteriaName: string;
    userValue: any;
    requiredValue: string;
    met: boolean;
  }[];
  missingCriteria: string[];
  score: number; // 0-100 percentage of criteria met
}
