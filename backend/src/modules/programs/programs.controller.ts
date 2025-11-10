import {
  Controller,
  Get,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { QueryProgramsDto } from './dto/query-programs.dto';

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
