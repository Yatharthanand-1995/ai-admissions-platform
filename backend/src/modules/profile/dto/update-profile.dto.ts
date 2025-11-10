import {
  IsString,
  IsOptional,
  IsDateString,
  IsArray,
  IsNumber,
  IsBoolean,
  Min,
  Max,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateProfileDto {
  // Basic Information
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsString()
  currentCountry?: string;

  @IsOptional()
  @IsString()
  currentCity?: string;

  // Study Preferences
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredStudyCountries?: string[];

  @IsOptional()
  @IsString()
  preferredStudyLevel?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredFields?: string[];

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  budgetMin?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  budgetMax?: number;

  @IsOptional()
  @IsString()
  budgetCurrency?: string;

  @IsOptional()
  @IsString()
  targetIntake?: string;

  // Academic Background
  @IsOptional()
  @IsString()
  highestEducation?: string;

  @IsOptional()
  @IsString()
  institutionName?: string;

  @IsOptional()
  @IsInt()
  @Min(1950)
  @Max(2030)
  @Type(() => Number)
  graduationYear?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  gpa?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  gpaScale?: number;

  @IsOptional()
  @IsString()
  fieldOfStudy?: string;

  // Test Scores
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(9)
  @Type(() => Number)
  ieltsScore?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  @Type(() => Number)
  toeflScore?: number;

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(160)
  @Type(() => Number)
  duolingoScore?: number;

  @IsOptional()
  @IsInt()
  @Min(260)
  @Max(340)
  @Type(() => Number)
  greScore?: number;

  @IsOptional()
  @IsInt()
  @Min(200)
  @Max(800)
  @Type(() => Number)
  gmatScore?: number;

  @IsOptional()
  @IsInt()
  @Min(400)
  @Max(1600)
  @Type(() => Number)
  satScore?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(36)
  @Type(() => Number)
  actScore?: number;

  // Work Experience
  @IsOptional()
  @IsBoolean()
  hasWorkExperience?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  @Type(() => Number)
  yearsOfExperience?: number;

  @IsOptional()
  @IsString()
  currentJobTitle?: string;

  @IsOptional()
  @IsString()
  industryExperience?: string;
}
