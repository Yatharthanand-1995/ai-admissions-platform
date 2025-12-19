import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('me/profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  async getProfile(@Request() req) {
    const profile = await this.profileService.getProfile(req.user.sub);
    return {
      success: true,
      data: profile,
    };
  }

  @Post()
  async updateProfile(@Request() req, @Body() dto: UpdateProfileDto) {
    const profile = await this.profileService.updateProfile(
      req.user.sub,
      dto,
    );
    return {
      success: true,
      data: profile,
      message: 'Profile updated successfully',
    };
  }

  @Post('sample-data')
  async fillWithSampleData(@Request() req) {
    const sampleData: UpdateProfileDto = {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '2000-01-15',
      nationality: 'United States',
      currentCountry: 'United States',
      currentCity: 'New York',
      preferredStudyCountries: ['United States', 'United Kingdom', 'Canada'],
      preferredStudyLevel: 'masters',
      preferredFields: ['Computer Science', 'Artificial Intelligence'],
      budgetMin: 20000,
      budgetMax: 50000,
      budgetCurrency: 'USD',
      targetIntake: 'Fall 2026',
      highestEducation: 'bachelors',
      institutionName: 'State University',
      graduationYear: 2024,
      gpa: 3.7,
      gpaScale: 4.0,
      fieldOfStudy: 'Computer Science',
      ieltsScore: 7.5,
      greScore: 320,
      hasWorkExperience: true,
      yearsOfExperience: 2,
      currentJobTitle: 'Software Developer',
      industryExperience: 'Technology',
    };

    const profile = await this.profileService.updateProfile(
      req.user.sub,
      sampleData,
    );

    return {
      success: true,
      data: profile,
      message: 'Profile filled with sample data successfully',
    };
  }
}
