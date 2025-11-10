import { IsString, IsOptional, IsEnum, IsNumber, IsDateString } from 'class-validator';

export class SaveScholarshipDto {
  @IsString()
  scholarshipId: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsEnum(['interested', 'applied', 'awarded', 'rejected'])
  status?: string;
}

export class UpdateSavedScholarshipDto {
  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsEnum(['interested', 'applied', 'awarded', 'rejected'])
  status?: string;

  @IsOptional()
  @IsDateString()
  appliedAt?: string;

  @IsOptional()
  @IsDateString()
  awardedAt?: string;

  @IsOptional()
  @IsNumber()
  awardAmount?: number;
}
