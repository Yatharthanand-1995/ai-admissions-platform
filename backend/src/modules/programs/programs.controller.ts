import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  NotFoundException,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { RecommendationsService } from './recommendations.service';
import { QueryProgramsDto } from './dto/query-programs.dto';
import { CompareProgramsDto } from './dto/compare-programs.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('programs')
export class ProgramsController {
  constructor(
    private readonly programsService: ProgramsService,
    private readonly recommendationsService: RecommendationsService,
  ) {}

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

  @Get('me/recommended')
  @UseGuards(JwtAuthGuard)
  async getRecommendedPrograms(
    @Request() req,
    @Query('degree') degree?: string,
    @Query('field') field?: string,
    @Query('countryId') countryId?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      const recommendations = await this.recommendationsService.getRecommendedPrograms(
        req.user.sub,
        {
          degree,
          field,
          countryId,
          limit: limit ? parseInt(limit) : 20,
        },
      );

      return {
        success: true,
        data: recommendations,
        meta: {
          total: recommendations.length,
          filters: { degree, field, countryId, limit },
        },
      };
    } catch (error) {
      if (error.message.includes('profile not found')) {
        throw new NotFoundException('Please complete your profile to get recommendations');
      }
      throw error;
    }
  }

  @Get(':id/requirements')
  async getProgramRequirements(@Param('id') id: string) {
    const program = await this.programsService.findOne(id);

    if (!program) {
      throw new NotFoundException(`Program with ID ${id} not found`);
    }

    // Extract document requirements based on degree level
    const documentRequirements = this.getDocumentRequirementsByDegree(program.degree);

    return {
      success: true,
      data: {
        programId: program.id,
        programName: program.name,
        degree: program.degree,
        academicRequirements: program.requirements.filter((r: any) => r.type === 'Academic'),
        testRequirements: program.requirements.filter((r: any) => r.type === 'Test Score'),
        languageRequirements: program.requirements.filter((r: any) => r.type === 'Language'),
        experienceRequirements: program.requirements.filter((r: any) => r.type === 'Experience'),
        documentRequirements,
        deadlines: program.intakes?.[0]?.deadlines || [],
      },
    };
  }

  private getDocumentRequirementsByDegree(degree: string): string[] {
    const commonDocuments = [
      'Passport Copy',
      'Financial Documents',
      'Statement of Purpose/Personal Statement',
      'Letters of Recommendation (2-3)',
    ];

    if (degree === 'Bachelor') {
      return [
        'High School Transcripts',
        'High School Diploma/Certificate',
        'English Proficiency Test Score (IELTS/TOEFL)',
        'Standardized Test Scores (SAT/ACT if required)',
        ...commonDocuments,
      ];
    } else if (degree === 'Master') {
      return [
        "Bachelor's Degree Transcripts",
        "Bachelor's Degree Certificate",
        'English Proficiency Test Score (IELTS/TOEFL)',
        'GRE/GMAT Score (if required)',
        'Resume/CV',
        'Work Experience Letters (if applicable)',
        ...commonDocuments,
      ];
    } else if (degree === 'PhD') {
      return [
        "Master's Degree Transcripts",
        "Master's Degree Certificate",
        "Bachelor's Degree Transcripts (sometimes required)",
        'English Proficiency Test Score (IELTS/TOEFL)',
        'GRE Score',
        'Research Proposal (2-5 pages)',
        'Detailed Academic CV',
        'Publications List (if any)',
        'Research Experience Letters',
        'Letters of Recommendation (3)',
        'Passport Copy',
        'Financial Documents',
      ];
    }

    return commonDocuments;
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
