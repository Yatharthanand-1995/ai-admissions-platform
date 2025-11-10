import { IsString, IsOptional, IsIn } from 'class-validator';

export class SaveProgramDto {
  @IsString()
  programId: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  @IsIn(['interested', 'applied', 'accepted', 'rejected', 'enrolled'])
  status?: string;
}
