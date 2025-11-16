import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { QueryProgramsDto } from './dto/query-programs.dto';
import { CompareProgramsDto } from './dto/compare-programs.dto';

@Controller('programs')
export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  @Get()
  async findAll(@Query() query: QueryProgramsDto) {
    const result = await this.programsService.findAll(query);

    return {
      success: true,
      ...result,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const program = await this.programsService.findOne(id);

    if (!program) {
      throw new NotFoundException(`Program with ID ${id} not found`);
    }

    return {
      success: true,
      data: program,
    };
  }

  @Post('compare')
  async comparePrograms(@Body() compareProgramsDto: CompareProgramsDto) {
    const programs = await this.programsService.comparePrograms(
      compareProgramsDto.programIds,
    );

    if (programs.length === 0) {
      throw new BadRequestException('No valid programs found for comparison');
    }

    if (programs.length < 2) {
      throw new BadRequestException('At least 2 valid programs are required for comparison');
    }

    return {
      success: true,
      data: programs,
    };
  }
}

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly programsService: ProgramsService) {}

  @Get()
  async findAll(
    @Query('search') search?: string,
    @Query('country') country?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.programsService.findUniversities({
      search,
      country,
      page,
      limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const university = await this.programsService.findUniversity(id);

    if (!university) {
      throw new NotFoundException(`University with ID ${id} not found`);
    }

    return {
      success: true,
      data: university,
    };
  }
}
