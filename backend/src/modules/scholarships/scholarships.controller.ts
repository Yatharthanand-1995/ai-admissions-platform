import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ScholarshipsService } from './scholarships.service';
import { MatchingService } from './matching.service';
import { ScholarshipQueryDto } from './dto/scholarship-query.dto';
import { CheckEligibilityDto } from './dto/check-eligibility.dto';
import { SaveScholarshipDto, UpdateSavedScholarshipDto } from './dto/save-scholarship.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/types/api-response.type';

@Controller('scholarships')
export class ScholarshipsController {
  constructor(
    private readonly scholarshipsService: ScholarshipsService,
    private readonly matchingService: MatchingService,
  ) {}

  /**
   * GET /api/v1/scholarships
   * Get all scholarships with optional filters
   */
  @Get()
  async findAll(@Query() query: ScholarshipQueryDto): Promise<ApiResponse> {
    const result = await this.scholarshipsService.findAll(query);
    return {
      success: true,
      data: result.data,
      meta: result.meta,
    };
  }

  /**
   * POST /api/v1/scholarships/check-eligibility
   * Check user eligibility for a scholarship
   * NOTE: This must come before :id to avoid route collision
   */
  @Post('check-eligibility')
  @UseGuards(JwtAuthGuard)
  async checkEligibility(@Body() dto: CheckEligibilityDto): Promise<ApiResponse> {
    const result = await this.scholarshipsService.checkEligibility(dto);
    return {
      success: true,
      data: result,
    };
  }

  /**
   * GET /api/v1/scholarships/program/:programId
   * Get scholarships for a specific program
   * NOTE: This must come before :id to avoid route collision
   */
  @Get('program/:programId')
  async findByProgram(@Param('programId') programId: string): Promise<ApiResponse> {
    const scholarships = await this.scholarshipsService.findByProgram(programId);
    return {
      success: true,
      data: scholarships,
    };
  }

  /**
   * GET /api/v1/scholarships/me/matched
   * Get matched scholarships for current user
   * NOTE: This must come before :id to avoid route collision
   */
  @Get('me/matched')
  @UseGuards(JwtAuthGuard)
  async getMatchedScholarships(@Request() req, @Query('limit') limit?: string): Promise<ApiResponse> {
    try {
      // Try to get stored matches first
      let matches: any[] = await this.matchingService.getMatchedScholarships(
        req.user.sub,
        limit ? parseInt(limit) : 20,
      );

      // If no matches found, generate them
      if (matches.length === 0) {
        matches = await this.matchingService.generateMatchedScholarships(req.user.sub);
      }

      const response: ApiResponse = {
        success: true,
        data: matches as any,
        meta: {
          total: matches.length,
        },
      };

      return response;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to get matched scholarships',
      };
    }
  }

  /**
   * POST /api/v1/scholarships/me/matched/refresh
   * Refresh matched scholarships for current user
   * NOTE: This must come before :id to avoid route collision
   */
  @Post('me/matched/refresh')
  @UseGuards(JwtAuthGuard)
  async refreshMatchedScholarships(@Request() req): Promise<ApiResponse> {
    try {
      const matches = await this.matchingService.refreshMatches(req.user.sub);
      return {
        success: true,
        data: matches,
        message: 'Matched scholarships refreshed successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to refresh matched scholarships',
      };
    }
  }

  /**
   * POST /api/v1/scholarships/me/saved
   * Save a scholarship for current user
   * NOTE: This must come before :id to avoid route collision
   */
  @Post('me/saved')
  @UseGuards(JwtAuthGuard)
  async saveScholarship(@Request() req, @Body() dto: SaveScholarshipDto): Promise<ApiResponse> {
    const saved = await this.scholarshipsService.saveScholarship(req.user.userId, dto);
    return {
      success: true,
      data: saved,
      message: 'Scholarship saved successfully',
    };
  }

  /**
   * GET /api/v1/scholarships/me/saved
   * Get current user's saved scholarships
   * NOTE: This must come before :id to avoid route collision
   */
  @Get('me/saved')
  @UseGuards(JwtAuthGuard)
  async getSavedScholarships(@Request() req): Promise<ApiResponse> {
    const saved = await this.scholarshipsService.getSavedScholarships(req.user.userId);
    return {
      success: true,
      data: saved,
    };
  }

  /**
   * PATCH /api/v1/scholarships/me/saved/:scholarshipId
   * Update saved scholarship
   * NOTE: This must come before :id to avoid route collision
   */
  @Patch('me/saved/:scholarshipId')
  @UseGuards(JwtAuthGuard)
  async updateSavedScholarship(
    @Request() req,
    @Param('scholarshipId') scholarshipId: string,
    @Body() dto: UpdateSavedScholarshipDto,
  ): Promise<ApiResponse> {
    const updated = await this.scholarshipsService.updateSavedScholarship(req.user.userId, scholarshipId, dto);
    return {
      success: true,
      data: updated,
      message: 'Saved scholarship updated successfully',
    };
  }

  /**
   * DELETE /api/v1/scholarships/me/saved/:scholarshipId
   * Remove saved scholarship
   * NOTE: This must come before :id to avoid route collision
   */
  @Delete('me/saved/:scholarshipId')
  @UseGuards(JwtAuthGuard)
  async removeSavedScholarship(@Request() req, @Param('scholarshipId') scholarshipId: string): Promise<ApiResponse> {
    await this.scholarshipsService.removeSavedScholarship(req.user.userId, scholarshipId);
    return {
      success: true,
      message: 'Scholarship removed from saved list',
    };
  }

  /**
   * GET /api/v1/scholarships/:id
   * Get scholarship by ID
   * NOTE: This must come LAST to avoid catching specific routes above
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ApiResponse> {
    const scholarship = await this.scholarshipsService.findOne(id);
    return {
      success: true,
      data: scholarship,
    };
  }
}
