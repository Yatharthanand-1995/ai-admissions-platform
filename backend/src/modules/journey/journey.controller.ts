import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JourneyService } from './journey.service';
import { SaveProgramDto } from './dto/save-program.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class JourneyController {
  constructor(private readonly journeyService: JourneyService) {}

  // ============================================
  // SAVED PROGRAMS
  // ============================================

  @Get('saved-programs')
  async getSavedPrograms(@Request() req) {
    const programs = await this.journeyService.getSavedPrograms(req.user.sub);
    return {
      success: true,
      data: programs,
    };
  }

  @Post('saved-programs')
  async saveProgram(@Request() req, @Body() dto: SaveProgramDto) {
    const savedProgram = await this.journeyService.saveProgram(
      req.user.sub,
      dto,
    );
    return {
      success: true,
      data: savedProgram,
      message: 'Program saved successfully',
    };
  }

  @Patch('saved-programs/:programId')
  async updateSavedProgram(
    @Request() req,
    @Param('programId') programId: string,
    @Body() dto: Partial<SaveProgramDto>,
  ) {
    const savedProgram = await this.journeyService.updateSavedProgram(
      req.user.sub,
      programId,
      dto,
    );
    return {
      success: true,
      data: savedProgram,
      message: 'Saved program updated successfully',
    };
  }

  @Delete('saved-programs/:programId')
  async removeSavedProgram(
    @Request() req,
    @Param('programId') programId: string,
  ) {
    await this.journeyService.removeSavedProgram(req.user.sub, programId);
    return {
      success: true,
      message: 'Program removed from saved list',
    };
  }

  // ============================================
  // TASKS
  // ============================================

  @Get('tasks')
  async getTasks(
    @Request() req,
    @Query('status') status?: string,
    @Query('category') category?: string,
  ) {
    const tasks = await this.journeyService.getTasks(req.user.sub, {
      status,
      category,
    });
    return {
      success: true,
      data: tasks,
    };
  }

  @Post('tasks')
  async createTask(@Request() req, @Body() dto: CreateTaskDto) {
    const task = await this.journeyService.createTask(req.user.sub, dto);
    return {
      success: true,
      data: task,
      message: 'Task created successfully',
    };
  }

  @Patch('tasks/:id')
  async updateTask(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    const task = await this.journeyService.updateTask(req.user.sub, id, dto);
    return {
      success: true,
      data: task,
      message: 'Task updated successfully',
    };
  }

  @Delete('tasks/:id')
  async deleteTask(@Request() req, @Param('id') id: string) {
    await this.journeyService.deleteTask(req.user.sub, id);
    return {
      success: true,
      message: 'Task deleted successfully',
    };
  }

  // ============================================
  // TIMELINE
  // ============================================

  @Get('timeline')
  async getTimeline(@Request() req) {
    const timeline = await this.journeyService.generateTimeline(req.user.sub);
    return {
      success: true,
      data: timeline,
    };
  }
}
