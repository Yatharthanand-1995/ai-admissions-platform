import { IsOptional, IsString, IsNumber, Min, Max, IsIn } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class QueryProgramsDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  country?: string; // Country code

  @IsOptional()
  @IsString()
  @IsIn(['Bachelor', 'Master', 'PhD'])
  degree?: string;

  @IsOptional()
  @IsString()
  field?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  @IsIn(['popular', 'ranking', 'recent'])
  sortBy?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  featured?: boolean;
}
