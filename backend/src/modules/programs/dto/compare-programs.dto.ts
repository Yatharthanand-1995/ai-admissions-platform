import { IsArray, IsString, ArrayMinSize, ArrayMaxSize } from 'class-validator';

export class CompareProgramsDto {
  @IsArray()
  @ArrayMinSize(2, { message: 'At least 2 programs are required for comparison' })
  @ArrayMaxSize(5, { message: 'Cannot compare more than 5 programs at once' })
  @IsString({ each: true })
  programIds: string[];
}
