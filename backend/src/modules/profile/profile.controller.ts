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
}
