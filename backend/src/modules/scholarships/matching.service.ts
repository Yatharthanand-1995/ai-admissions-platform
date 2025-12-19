import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ScholarshipsService } from './scholarships.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

export interface ScholarshipMatch {
  scholarship: any;
  matchScore: number;
  eligibilityScore: number;
  eligible: boolean;
  matchReasons: string[];
  missingCriteria: string[];
  lastCalculated?: Date;
}

@Injectable()
export class MatchingService {
  constructor(
    private prisma: PrismaService,
    private scholarshipsService: ScholarshipsService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  /**
   * Generate matched scholarships for a user
   * Calculates match scores and stores them in the database
   */
  async generateMatchedScholarships(userId: string): Promise<ScholarshipMatch[]> {
    // Check cache first
    const cacheKey = `matched_scholarships:${userId}`;
    const cached = await this.cacheManager.get<ScholarshipMatch[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // Get user profile
    const userProfile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!userProfile) {
      throw new Error('User profile not found. Please complete your profile first.');
    }

    // Check if profile has minimum required data for matching
    const hasMinimumData = userProfile.gpa || userProfile.ieltsScore || userProfile.toeflScore;
    if (!hasMinimumData) {
      // Return empty results with helpful message instead of throwing
      return [];
    }

    // Get all active scholarships with upcoming deadlines
    const now = new Date();
    const scholarships = await this.prisma.scholarship.findMany({
      where: {
        isActive: true,
        applicationDeadline: {
          gte: now, // Only scholarships with future deadlines
        },
      },
      include: {
        university: {
          include: {
            country: true,
          },
        },
        eligibilityCriteria: true,
      },
      orderBy: {
        applicationDeadline: 'asc', // Sort by closest deadline first
      },
    });

    // Calculate match score for each scholarship
    const matches: ScholarshipMatch[] = [];

    for (const scholarship of scholarships) {
      // Check eligibility using existing service
      const eligibility = await this.scholarshipsService.checkEligibility({
        scholarshipId: scholarship.id,
        gpa: userProfile.gpa?.toNumber(),
        gpaScale: userProfile.gpaScale?.toNumber(),
        ieltsScore: userProfile.ieltsScore?.toNumber(),
        toeflScore: userProfile.toeflScore ?? undefined,
        greScore: userProfile.greScore ?? undefined,
        gmatScore: userProfile.gmatScore ?? undefined,
        nationality: userProfile.nationality ?? undefined,
        fields: userProfile.preferredFields,
      });

      // Calculate enhanced match score
      const matchScore = this.calculateMatchScore(userProfile, scholarship, eligibility);
      const matchReasons = this.generateMatchReasons(userProfile, scholarship, eligibility);

      // Lower threshold for incomplete profiles to show more options
      const threshold = hasMinimumData ? 40 : 30;
      if (matchScore >= threshold) {
        matches.push({
          scholarship,
          matchScore,
          eligibilityScore: eligibility.score,
          eligible: eligibility.eligible,
          matchReasons,
          missingCriteria: eligibility.missingCriteria,
        });

        // Store in database
        await this.prisma.matchedScholarship.upsert({
          where: {
            userId_scholarshipId: {
              userId,
              scholarshipId: scholarship.id,
            },
          },
          create: {
            userId,
            scholarshipId: scholarship.id,
            matchScore,
            eligibilityScore: eligibility.score,
            matchReasons,
            missingCriteria: eligibility.missingCriteria,
          },
          update: {
            matchScore,
            eligibilityScore: eligibility.score,
            matchReasons,
            missingCriteria: eligibility.missingCriteria,
            lastCalculated: new Date(),
          },
        });
      }
    }

    // Sort by match score (descending)
    matches.sort((a, b) => b.matchScore - a.matchScore);

    // Take top 20 matches
    const topMatches = matches.slice(0, 20);

    // Cache for 24 hours
    await this.cacheManager.set(cacheKey, topMatches, 86400000);

    return topMatches;
  }

  /**
   * Get stored matched scholarships for a user
   */
  async getMatchedScholarships(userId: string, limit = 20) {
    const matches = await this.prisma.matchedScholarship.findMany({
      where: { userId },
      include: {
        scholarship: {
          include: {
            university: {
              include: {
                country: true,
              },
            },
            eligibilityCriteria: true,
          },
        },
      },
      orderBy: {
        matchScore: 'desc',
      },
      take: limit,
    });

    return matches.map((match) => ({
      scholarship: match.scholarship,
      matchScore: match.matchScore,
      eligibilityScore: match.eligibilityScore,
      eligible: match.missingCriteria.length === 0,
      matchReasons: match.matchReasons,
      missingCriteria: match.missingCriteria,
      lastCalculated: match.lastCalculated,
    }));
  }

  /**
   * Calculate match score
   * 60% weight on eligibility score
   * 40% weight on preference alignment
   */
  private calculateMatchScore(profile: any, scholarship: any, eligibility: any): number {
    let score = eligibility.score * 0.6; // 60% weight on eligibility

    // Preference alignment (40% total)
    let preferenceScore = 0;

    // Field alignment (15%)
    if (profile.preferredFields && profile.preferredFields.length > 0) {
      const scholarshipField = scholarship.eligibilityCriteria.find(
        (c: any) => c.criteriaType === 'field'
      )?.criteriaValue;

      if (scholarshipField) {
        const allowedFields = scholarshipField.split(',').map((f: string) => f.trim());
        const hasFieldMatch = profile.preferredFields.some((pf: string) =>
          allowedFields.some((af: string) => af.toLowerCase().includes(pf.toLowerCase()))
        );
        if (hasFieldMatch) preferenceScore += 15;
      } else {
        // No field restriction = all fields match
        preferenceScore += 10;
      }
    }

    // Budget alignment (10%)
    if (profile.budgetMax && scholarship.amount) {
      const scholarshipAmount = parseFloat(scholarship.amount.toString());
      if (scholarshipAmount > 0) {
        const budgetMax = parseFloat(profile.budgetMax.toString());
        // Full scholarship covers more than half of typical program cost
        if (scholarship.amountType === 'full') {
          preferenceScore += 10;
        } else if (scholarshipAmount >= budgetMax * 0.25) {
          // Partial scholarship covers at least 25% of budget
          preferenceScore += 7;
        } else if (scholarshipAmount >= budgetMax * 0.10) {
          preferenceScore += 4;
        }
      }
    }

    // Study level alignment (10%)
    if (profile.preferredStudyLevel) {
      const scholarshipCriteria = scholarship.eligibilityCriteria.find(
        (c: any) => c.criteriaType === 'study_level'
      );

      if (!scholarshipCriteria ||
          scholarshipCriteria.criteriaValue?.includes(profile.preferredStudyLevel)) {
        preferenceScore += 10;
      }
    }

    // Country preference (5%)
    if (profile.preferredStudyCountries && profile.preferredStudyCountries.length > 0 && scholarship.university) {
      const scholarshipCountry = scholarship.university.country?.code;
      if (profile.preferredStudyCountries.includes(scholarshipCountry)) {
        preferenceScore += 5;
      }
    }

    score += preferenceScore;

    return Math.min(Math.round(score), 100);
  }

  /**
   * Generate human-readable match reasons
   */
  private generateMatchReasons(profile: any, scholarship: any, eligibility: any): string[] {
    const reasons: string[] = [];

    // Eligibility-based reasons
    if (eligibility.eligible) {
      reasons.push('You meet all eligibility criteria');
    } else if (eligibility.score >= 70) {
      reasons.push('You meet most eligibility criteria');
    }

    // GPA reason
    const gpaMatch = eligibility.matchedCriteria.find((c: any) => c.criteriaName.includes('GPA'));
    if (gpaMatch && gpaMatch.met) {
      reasons.push(`Your GPA (${gpaMatch.userValue}) meets the requirement`);
    }

    // Test score reasons
    const testScores = ['IELTS', 'TOEFL', 'GRE', 'GMAT'];
    testScores.forEach((test) => {
      const testMatch = eligibility.matchedCriteria.find((c: any) => c.criteriaName.includes(test));
      if (testMatch && testMatch.met) {
        reasons.push(`${test} score of ${testMatch.userValue} meets requirement`);
      }
    });

    // Field alignment
    if (profile.preferredFields && profile.preferredFields.length > 0) {
      const fieldCriterion = scholarship.eligibilityCriteria.find((c: any) => c.criteriaType === 'field');
      if (fieldCriterion) {
        const allowedFields = fieldCriterion.criteriaValue?.split(',').map((f: string) => f.trim()) || [];
        const matchingFields = profile.preferredFields.filter((pf: string) =>
          allowedFields.some((af: string) => af.toLowerCase().includes(pf.toLowerCase()))
        );
        if (matchingFields.length > 0) {
          reasons.push(`Field of study matches: ${matchingFields.join(', ')}`);
        }
      }
    }

    // Amount/funding type
    if (scholarship.amountType === 'full') {
      reasons.push('Full scholarship covers all tuition');
    } else if (scholarship.amountType === 'partial' && scholarship.amount) {
      const amount = parseFloat(scholarship.amount.toString());
      reasons.push(`Provides ${scholarship.amountCurrency} ${amount.toLocaleString()} in funding`);
    }

    // Provider trust
    if (scholarship.provider === 'university') {
      reasons.push('University-funded scholarship');
    } else if (scholarship.provider === 'government') {
      reasons.push('Government-sponsored program');
    }

    // Renewable
    if (scholarship.renewable) {
      reasons.push('Renewable scholarship (multi-year funding)');
    }

    return reasons.slice(0, 5); // Return top 5 reasons
  }

  /**
   * Refresh matched scholarships for a user
   */
  async refreshMatches(userId: string): Promise<ScholarshipMatch[]> {
    // Clear cache
    const cacheKey = `matched_scholarships:${userId}`;
    await this.cacheManager.del(cacheKey);

    // Regenerate matches
    return this.generateMatchedScholarships(userId);
  }
}
