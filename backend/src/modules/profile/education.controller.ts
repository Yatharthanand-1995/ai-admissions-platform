import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { EducationService } from './education.service';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('me/education')
@UseGuards(JwtAuthGuard)
export class EducationController {
  constructor(private readonly educationService: EducationService) {}

  @Post()
  create(@Request() req, @Body() createEducationDto: CreateEducationDto) {
    return this.educationService.create(req.user.sub, createEducationDto);
  }

  @Get()
  findAll(@Request() req) {
    return this.educationService.findAll(req.user.sub);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.educationService.findOne(id, req.user.sub);
  }

  @Patch(':id')
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateEducationDto: UpdateEducationDto,
  ) {
    return this.educationService.update(id, req.user.sub, updateEducationDto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.educationService.remove(id, req.user.sub);
  }
}
