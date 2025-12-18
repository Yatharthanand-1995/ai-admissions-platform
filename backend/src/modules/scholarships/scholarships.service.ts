import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ScholarshipQueryDto } from './dto/scholarship-query.dto';
import { CheckEligibilityDto, EligibilityResult } from './dto/check-eligibility.dto';
import { SaveScholarshipDto, UpdateSavedScholarshipDto } from './dto/save-scholarship.dto';

@Injectable()
export class ScholarshipsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Find all scholarships with optional filters and pagination
   */
  async findAll(query: ScholarshipQueryDto) {
    const { search, type, provider, universityId, amountType, country, page = 1, limit = 20, sortBy = 'name', sortOrder = 'asc' } = query;

    const where: Prisma.ScholarshipWhereInput = {
      isActive: true,
    };

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Type filter
    if (type) {
      where.type = type;
    }

    // Provider filter
    if (provider) {
      where.provider = provider;
    }

    // University filter
    if (universityId) {
      where.universityId = universityId;
    }

    // Amount type filter
    if (amountType) {
      where.amountType = amountType;
    }

    // Country filter
    if (country) {
      where.university = {
        country: {
          code: country,
        },
      };
    }

    // Sorting
    const orderBy: Prisma.ScholarshipOrderByWithRelationInput = {};
    if (sortBy === 'amount') {
      orderBy.amount = sortOrder;
    } else if (sortBy === 'deadline') {
      orderBy.applicationDeadline = sortOrder;
    } else if (sortBy === 'numberOfAwards') {
      orderBy.numberOfAwards = sortOrder;
    } else {
      orderBy.name = sortOrder;
    }

    // Get total count for pagination
    const total = await this.prisma.scholarship.count({ where });

    // Get scholarships with pagination
    const scholarships = await this.prisma.scholarship.findMany({
      where,
      include: {
        university: {
          include: {
            country: true,
          },
        },
        eligibilityCriteria: true,
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: scholarships,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Find scholarship by ID
   */
  async findOne(id: string) {
    const scholarship = await this.prisma.scholarship.findUnique({
      where: { id },
      include: {
        university: {
          include: {
            country: true,
          },
        },
        eligibilityCriteria: {
          orderBy: {
            isRequired: 'desc',
          },
        },
      },
    });

    if (!scholarship) {
      throw new Error('Scholarship not found');
    }

    // Increment view count
    await this.prisma.scholarship.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return scholarship;
  }

  /**
   * Check eligibility for a scholarship
   * Compares user's profile/test scores against scholarship criteria
   */
  async checkEligibility(dto: CheckEligibilityDto): Promise<EligibilityResult> {
    const scholarship = await this.prisma.scholarship.findUnique({
      where: { id: dto.scholarshipId },
      include: {
        eligibilityCriteria: true,
      },
    });

    if (!scholarship) {
      throw new Error('Scholarship not found');
    }

    const matchedCriteria: EligibilityResult['matchedCriteria'] = [];
    const missingCriteria: string[] = [];
    let totalCriteria = 0;
    let metCriteria = 0;

    // Check each eligibility criterion
    for (const criterion of scholarship.eligibilityCriteria) {
      totalCriteria++;
      const { criteriaType, criteriaName, criteriaValue, operator, isRequired } = criterion;

      let userValue: any = null;
      let met = false;

      // Extract user value based on criteria type
      if (criteriaType === 'gpa') {
        userValue = dto.gpa;
        if (userValue !== undefined && criteriaValue) {
          // Normalize GPA to 4.0 scale for comparison
          const gpaScale = dto.gpaScale || 4.0;
          const normalizedGpa = (userValue / gpaScale) * 4.0;
          met = this.compareValues(normalizedGpa, parseFloat(criteriaValue), operator);
          // Store normalized GPA for display
          userValue = `${userValue}/${gpaScale} (${normalizedGpa.toFixed(2)}/4.0)`;
        }
      } else if (criteriaType === 'test_score') {
        // Match test score based on criteria name
        if (criteriaName.includes('GRE')) {
          userValue = dto.greScore;
        } else if (criteriaName.includes('GMAT')) {
          userValue = dto.gmatScore;
        } else if (criteriaName.includes('TOEFL')) {
          userValue = dto.toeflScore;
        } else if (criteriaName.includes('IELTS')) {
          userValue = dto.ieltsScore;
        }

        if (userValue !== undefined && criteriaValue) {
          met = this.compareValues(userValue, parseFloat(criteriaValue), operator);
        }
      } else if (criteriaType === 'nationality') {
        userValue = dto.nationality;
        if (userValue && criteriaValue) {
          met = this.compareValues(userValue, criteriaValue, operator);
        }
      } else if (criteriaType === 'field') {
        userValue = dto.field || dto.fields?.join(', ');
        if (userValue && criteriaValue) {
          // Handle field matching (IN operator for multiple fields)
          if (operator === 'IN') {
            const allowedFields = criteriaValue.split(',').map((f) => f.trim());
            const userFields = dto.fields || (dto.field ? [dto.field] : []);
            met = userFields.some((uf) => uf && allowedFields.includes(uf));
          } else {
            met = this.compareValues(userValue, criteriaValue, operator);
          }
        }
      } else if (criteriaType === 'income') {
        userValue = dto.householdIncome;
        if (criteriaValue === 'required') {
          met = userValue !== undefined;
        }
      }

      // Record result
      if (userValue !== undefined && userValue !== null) {
        matchedCriteria.push({
          criteriaName,
          userValue,
          requiredValue: criteriaValue || 'N/A',
          met,
        });
        if (met) metCriteria++;
      } else {
        if (isRequired) {
          missingCriteria.push(criteriaName);
        }
      }
    }

    // Calculate eligibility
    const eligible = missingCriteria.length === 0 && matchedCriteria.every((c) => c.met);
    const score = totalCriteria > 0 ? Math.round((metCriteria / totalCriteria) * 100) : 0;

    return {
      eligible,
      matchedCriteria,
      missingCriteria,
      score,
    };
  }

  /**
   * Compare values based on operator
   */
  private compareValues(userValue: any, requiredValue: any, operator: string): boolean {
    switch (operator) {
      case '>=':
        return userValue >= requiredValue;
      case '<=':
        return userValue <= requiredValue;
      case '=':
        return userValue === requiredValue;
      case '>':
        return userValue > requiredValue;
      case '<':
        return userValue < requiredValue;
      case 'IN': {
        const allowedValues = String(requiredValue).split(',').map((v) => v.trim());
        return allowedValues.includes(String(userValue));
      }
      case 'NOT_IN': {
        const excludedValues = String(requiredValue).split(',').map((v) => v.trim());
        return !excludedValues.includes(String(userValue));
      }
      default:
        return false;
    }
  }

  /**
   * Get scholarships for a specific program
   */
  async findByProgram(programId: string) {
    // Find scholarships that are:
    // 1. Program-specific (matching programId)
    // 2. University-wide (matching program's university but programId is null)
    const program = await this.prisma.program.findUnique({
      where: { id: programId },
      include: { university: true },
    });

    if (!program) {
      throw new Error('Program not found');
    }

    const scholarships = await this.prisma.scholarship.findMany({
      where: {
        isActive: true,
        OR: [
          { programId },
          {
            universityId: program.universityId,
            programId: null,
          },
        ],
      },
      include: {
        university: {
          include: { country: true },
        },
        eligibilityCriteria: true,
      },
      orderBy: {
        amount: 'desc',
      },
    });

    return scholarships;
  }

  /**
   * Save a scholarship for user
   */
  async saveScholarship(userId: string, dto: SaveScholarshipDto) {
    // Check if already saved
    const existing = await this.prisma.savedScholarship.findUnique({
      where: {
        userId_scholarshipId: {
          userId,
          scholarshipId: dto.scholarshipId,
        },
      },
    });

    if (existing) {
      throw new Error('Scholarship already saved');
    }

    const saved = await this.prisma.savedScholarship.create({
      data: {
        userId,
        scholarshipId: dto.scholarshipId,
        notes: dto.notes,
        status: dto.status || 'interested',
      },
      include: {
        scholarship: {
          include: {
            university: {
              include: { country: true },
            },
            eligibilityCriteria: true,
          },
        },
      },
    });

    return saved;
  }

  /**
   * Get user's saved scholarships
   */
  async getSavedScholarships(userId: string) {
    const saved = await this.prisma.savedScholarship.findMany({
      where: { userId },
      include: {
        scholarship: {
          include: {
            university: {
              include: { country: true },
            },
            eligibilityCriteria: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return saved;
  }

  /**
   * Update saved scholarship
   */
  async updateSavedScholarship(userId: string, scholarshipId: string, dto: UpdateSavedScholarshipDto) {
    const saved = await this.prisma.savedScholarship.findUnique({
      where: {
        userId_scholarshipId: {
          userId,
          scholarshipId,
        },
      },
    });

    if (!saved) {
      throw new Error('Saved scholarship not found');
    }

    const updated = await this.prisma.savedScholarship.update({
      where: {
        userId_scholarshipId: {
          userId,
          scholarshipId,
        },
      },
      data: {
        notes: dto.notes,
        status: dto.status,
        appliedAt: dto.appliedAt ? new Date(dto.appliedAt) : undefined,
        awardedAt: dto.awardedAt ? new Date(dto.awardedAt) : undefined,
        awardAmount: dto.awardAmount,
      },
      include: {
        scholarship: {
          include: {
            university: {
              include: { country: true },
            },
          },
        },
      },
    });

    return updated;
  }

  /**
   * Remove saved scholarship
   */
  async removeSavedScholarship(userId: string, scholarshipId: string) {
    await this.prisma.savedScholarship.delete({
      where: {
        userId_scholarshipId: {
          userId,
          scholarshipId,
        },
      },
    });

    return { success: true };
  }
}
