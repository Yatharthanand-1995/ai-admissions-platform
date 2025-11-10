import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ScholarshipQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  type?: string; // merit, need-based, athletic, diversity, country-specific

  @IsOptional()
  @IsString()
  provider?: string; // university, government, private

  @IsOptional()
  @IsString()
  universityId?: string;

  @IsOptional()
  @IsString()
  amountType?: string; // full, partial, fixed

  @IsOptional()
  @IsString()
  country?: string; // country code

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;

  @IsOptional()
  @IsEnum(['amount', 'deadline', 'name', 'numberOfAwards'])
  sortBy?: 'amount' | 'deadline' | 'name' | 'numberOfAwards' = 'name';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'asc';
}
