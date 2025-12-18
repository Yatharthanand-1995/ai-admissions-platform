import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calculate profile completion score (0-100)
   * Weighted scoring system:
   * - Basic Info: 30%
   * - Academic: 25%
   * - Test Scores: 20%
   * - Preferences: 15%
   * - Work Experience: 10%
   */
  calculateCompletionScore(profile: any): number {
    let score = 0;

    // Basic Info (30 points) - 5 fields x 6 points each
    const basicFields = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'nationality',
      'currentCountry',
      'currentCity',
    ];
    const basicCompleted = basicFields.filter((field) => profile[field]).length;
    score += (basicCompleted / basicFields.length) * 30;

    // Academic Background (25 points) - 5 fields x 5 points each
    const academicFields = [
      'highestEducation',
      'institutionName',
      'graduationYear',
      'gpa',
      'fieldOfStudy',
    ];
    const academicCompleted = academicFields.filter(
      (field) => profile[field],
    ).length;
    score += (academicCompleted / academicFields.length) * 25;

    // Test Scores (20 points) - at least one English test (15) + optional GRE/GMAT (5)
    const hasEnglishTest =
      profile.ieltsScore || profile.toeflScore || profile.duolingoScore;
    if (hasEnglishTest) score += 15;

    const hasGradTest =
      profile.greScore || profile.gmatScore || profile.satScore || profile.actScore;
    if (hasGradTest) score += 5;

    // Preferences (15 points) - 3 fields x 5 points each
    const preferenceFields = [
      'preferredStudyCountries',
      'preferredStudyLevel',
      'preferredFields',
    ];
    let preferenceScore = 0;
    if (
      profile.preferredStudyCountries &&
      profile.preferredStudyCountries.length > 0
    )
      preferenceScore += 5;
    if (profile.preferredStudyLevel) preferenceScore += 5;
    if (profile.preferredFields && profile.preferredFields.length > 0)
      preferenceScore += 5;
    score += preferenceScore;

    // Work Experience (10 points)
    if (profile.hasWorkExperience) {
      score += 5;
      if (profile.yearsOfExperience) score += 2.5;
      if (profile.currentJobTitle) score += 2.5;
    } else {
      score += 10; // Not required, so give full points if not applicable
    }

    return Math.round(score);
  }

  async getProfile(userId: string) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      // Create empty profile if doesn't exist
      return await this.prisma.userProfile.create({
        data: {
          userId,
          profileCompletionScore: 0,
        },
      });
    }

    return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    // First get or create the profile
    let profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      profile = await this.prisma.userProfile.create({
        data: { userId, profileCompletionScore: 0 },
      });
    }

    // Prepare update data
    const updateData: Prisma.UserProfileUpdateInput = {
      ...dto,
    };

    // Convert dateOfBirth string to Date object if provided
    if (dto.dateOfBirth) {
      updateData.dateOfBirth = new Date(dto.dateOfBirth);
    }

    // Calculate new completion score
    const mergedProfile = { ...profile, ...dto };
    const completionScore = this.calculateCompletionScore(mergedProfile);
    updateData.profileCompletionScore = completionScore;

    // Update profile
    const updated = await this.prisma.userProfile.update({
      where: { userId },
      data: updateData,
    });

    return updated;
  }

  async deleteProfile(userId: string) {
    await this.prisma.userProfile.delete({
      where: { userId },
    });
  }
}
