import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';

@Injectable()
export class EducationService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateEducationDto) {
    // Convert date strings to Date objects
    const data: any = {
      ...dto,
      userId,
      startDate: new Date(dto.startDate),
    };

    if (dto.endDate) {
      data.endDate = new Date(dto.endDate);
    }

    // If marking as current, set endDate to null
    if (dto.isCurrent) {
      data.endDate = null;
    }

    const education = await this.prisma.education.create({
      data,
    });

    // Auto-sync profile GPA from highest education
    await this.syncProfileFromEducation(userId);

    return education;
  }

  async findAll(userId: string) {
    return this.prisma.education.findMany({
      where: { userId },
      orderBy: [
        { isCurrent: 'desc' }, // Current education first
        { endDate: 'desc' },   // Then most recent
        { startDate: 'desc' },
      ],
    });
  }

  async findOne(id: string, userId: string) {
    const education = await this.prisma.education.findFirst({
      where: { id, userId },
    });

    if (!education) {
      throw new NotFoundException('Education record not found');
    }

    return education;
  }

  async update(id: string, userId: string, dto: UpdateEducationDto) {
    // Verify ownership
    await this.findOne(id, userId);

    // Convert date strings to Date objects
    const data: any = { ...dto };

    if (dto.startDate) {
      data.startDate = new Date(dto.startDate);
    }

    if (dto.endDate) {
      data.endDate = new Date(dto.endDate);
    }

    // If marking as current, set endDate to null
    if (dto.isCurrent) {
      data.endDate = null;
    }

    const education = await this.prisma.education.update({
      where: { id },
      data,
    });

    // Auto-sync profile GPA from highest education
    await this.syncProfileFromEducation(userId);

    return education;
  }

  async remove(id: string, userId: string) {
    // Verify ownership
    await this.findOne(id, userId);

    await this.prisma.education.delete({
      where: { id },
    });

    // Auto-sync profile GPA from remaining education
    await this.syncProfileFromEducation(userId);

    return { success: true };
  }

  // Get highest education level
  async getHighestEducation(userId: string) {
    const educations = await this.findAll(userId);

    if (educations.length === 0) {
      return null;
    }

    // Education hierarchy
    const hierarchy = {
      'phd': 5,
      'masters': 4,
      'bachelors': 3,
      'diploma': 2,
      'high_school': 1,
    };

    const highest = educations.reduce((max, edu) => {
      const current = hierarchy[edu.degree.toLowerCase()] || 0;
      const maximum = hierarchy[max.degree.toLowerCase()] || 0;
      return current > maximum ? edu : max;
    });

    return highest;
  }

  /**
   * Sync user profile GPA from highest education record
   * Automatically updates profile when education is created/updated/deleted
   */
  private async syncProfileFromEducation(userId: string) {
    const highestEducation = await this.getHighestEducation(userId);

    // Update profile with highest education GPA
    if (highestEducation && highestEducation.gpa) {
      await this.prisma.userProfile.update({
        where: { userId },
        data: {
          gpa: highestEducation.gpa,
          gpaScale: highestEducation.gpaScale || 4.0,
          highestEducation: highestEducation.degree,
          institutionName: highestEducation.institutionName,
          fieldOfStudy: highestEducation.fieldOfStudy,
        },
      });
    }
  }
}
