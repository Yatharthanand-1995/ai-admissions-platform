import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface ProgramRecommendation {
  programId: string;
  matchScore: number; // 0-100
  matchCategory: 'reach' | 'target' | 'safety'; // Based on acceptance rate vs profile
  matchReasons: string[];
  missingRequirements: string[];
  program: any;
}

@Injectable()
export class RecommendationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get personalized program recommendations for a user based on their profile
   */
  async getRecommendedPrograms(
    userId: string,
    filters?: {
      degree?: string;
      field?: string;
      countryId?: string;
      limit?: number;
    },
  ): Promise<ProgramRecommendation[]> {
    // Get user profile and education history
    const [profile, educationHistory] = await Promise.all([
      this.prisma.userProfile.findUnique({
        where: { userId },
      }),
      this.prisma.education.findMany({
        where: { userId },
        orderBy: [
          { isCurrent: 'desc' },
          { endDate: 'desc' },
          { startDate: 'desc' },
        ],
      }),
    ]);

    if (!profile) {
      throw new Error('User profile not found. Please complete your profile first.');
    }

    // Get highest education from education history
    const highestEducation = educationHistory.length > 0
      ? this.getHighestEducation(educationHistory)
      : null;

    // Build query based on filters and profile preferences
    const whereClause: any = {};

    // Filter by degree level from profile or filter
    if (filters?.degree) {
      whereClause.degree = filters.degree;
    } else if (profile.preferredStudyLevel) {
      whereClause.degree = this.mapStudyLevelToDegree(profile.preferredStudyLevel);
    }

    // Filter by field from profile or filter
    if (filters?.field) {
      whereClause.field = filters.field;
    } else if (profile.preferredFields && profile.preferredFields.length > 0) {
      whereClause.field = { in: profile.preferredFields };
    }

    // Filter by country from profile or filter
    if (filters?.countryId) {
      whereClause.university = { countryId: filters.countryId };
    } else if (profile.preferredStudyCountries && profile.preferredStudyCountries.length > 0) {
      whereClause.university = {
        country: {
          code3: { in: profile.preferredStudyCountries },
        },
      };
    }

    // Get programs with requirements
    const programs = await this.prisma.program.findMany({
      where: whereClause,
      include: {
        university: {
          include: { country: true },
        },
        costs: {
          where: { studentType: 'International' },
          take: 1,
        },
        requirements: true,
        intakes: {
          where: { isOpen: true },
          take: 1,
          include: {
            deadlines: {
              orderBy: { deadline: 'asc' },
              take: 1,
            },
          },
        },
      },
      take: filters?.limit || 50,
    });

    // Calculate match scores for each program
    const recommendations: ProgramRecommendation[] = [];

    for (const program of programs) {
      const { matchScore, matchReasons, missingRequirements, matchCategory } =
        await this.calculateProgramMatch(profile, program, educationHistory, highestEducation);

      recommendations.push({
        programId: program.id,
        matchScore,
        matchCategory,
        matchReasons,
        missingRequirements,
        program,
      });
    }

    // Sort by match score (highest first)
    recommendations.sort((a, b) => b.matchScore - a.matchScore);

    // Return top matches
    return recommendations.slice(0, filters?.limit || 20);
  }

  /**
   * Calculate match score between user profile and program
   * Score breakdown:
   * - Academic match: 40%
   * - Test scores match: 30%
   * - Budget match: 15%
   * - Preference match: 15%
   */
  private async calculateProgramMatch(profile: any, program: any, educationHistory: any[], highestEducation: any) {
    let score = 0;
    const matchReasons: string[] = [];
    const missingRequirements: string[] = [];

    // 1. Academic Match (40 points)
    const academicScore = this.calculateAcademicMatch(profile, program, highestEducation);
    score += academicScore.score;
    matchReasons.push(...academicScore.reasons);
    missingRequirements.push(...academicScore.missing);

    // 2. Test Scores Match (30 points)
    const testScore = this.calculateTestScoreMatch(profile, program);
    score += testScore.score;
    matchReasons.push(...testScore.reasons);
    missingRequirements.push(...testScore.missing);

    // 3. Budget Match (15 points)
    const budgetScore = this.calculateBudgetMatch(profile, program);
    score += budgetScore.score;
    matchReasons.push(...budgetScore.reasons);

    // 4. Preference Match (15 points)
    const prefScore = this.calculatePreferenceMatch(profile, program);
    score += prefScore.score;
    matchReasons.push(...prefScore.reasons);

    // Determine match category based on acceptance rate and score
    const matchCategory = this.determineMatchCategory(
      program.university.acceptanceRate,
      score,
      academicScore.score,
    );

    return {
      matchScore: Math.round(score),
      matchReasons,
      missingRequirements,
      matchCategory,
    };
  }

  private calculateAcademicMatch(profile: any, program: any, highestEducation: any) {
    let score = 0;
    const reasons: string[] = [];
    const missing: string[] = [];

    // Get GPA requirements
    const gpaReq = program.requirements.find(
      (r: any) => r.type === 'Academic' && r.name === 'GPA',
    );

    // Use GPA from education history if available, otherwise fall back to profile
    const gpaSource = highestEducation?.gpa || profile.gpa;
    const gpaScaleSource = highestEducation?.gpaScale || profile.gpaScale;

    if (gpaSource && gpaReq) {
      const minGpa = parseFloat(gpaReq.minimumValue);
      const userGpa = parseFloat(gpaSource.toString());
      const gpaScale = parseFloat(gpaScaleSource?.toString() || '4.0');

      // Normalize GPA to 4.0 scale
      const normalizedGpa = (userGpa / gpaScale) * 4.0;

      if (normalizedGpa >= minGpa + 0.5) {
        score += 40; // Exceeds requirement significantly
        reasons.push(`Your GPA (${userGpa}/${gpaScale}) exceeds the minimum requirement`);
      } else if (normalizedGpa >= minGpa) {
        score += 35; // Meets requirement
        reasons.push(`Your GPA meets the minimum requirement (${minGpa})`);
      } else if (normalizedGpa >= minGpa - 0.3) {
        score += 25; // Close to requirement
        reasons.push(`Your GPA is close to the requirement (${minGpa})`);
      } else {
        score += 10; // Below requirement
        missing.push(`GPA requirement: ${minGpa} (you have ${normalizedGpa.toFixed(2)})`);
      }
    } else if (gpaReq) {
      score += 15; // No GPA provided, partial score
      missing.push(`Please add your GPA to your profile`);
    } else {
      score += 30; // No GPA requirement
      reasons.push('No strict GPA requirement');
    }

    // Check education level match - prefer education history over profile
    const educationLevel = highestEducation?.degree || profile.highestEducation;
    if (educationLevel) {
      const degreeMatch = this.checkEducationLevelMatch(educationLevel, program.degree);
      if (degreeMatch) {
        if (highestEducation) {
          reasons.push(`Your ${highestEducation.degree} from ${highestEducation.institutionName} matches program requirements`);
        } else {
          reasons.push(`Your education level matches program requirements`);
        }
      }
    }

    return { score, reasons, missing };
  }

  private calculateTestScoreMatch(profile: any, program: any) {
    let score = 0;
    const reasons: string[] = [];
    const missing: string[] = [];

    // Language tests (IELTS/TOEFL)
    const ieltsReq = program.requirements.find(
      (r: any) => r.type === 'Language' && r.name === 'IELTS',
    );
    const toeflReq = program.requirements.find(
      (r: any) => r.type === 'Language' && r.name === 'TOEFL',
    );

    if (profile.ieltsScore || profile.toeflScore) {
      if (profile.ieltsScore && ieltsReq) {
        const minIelts = parseFloat(ieltsReq.minimumValue);
        const userIelts = parseFloat(profile.ieltsScore.toString());

        if (userIelts >= minIelts + 0.5) {
          score += 15;
          reasons.push(`IELTS score ${userIelts} exceeds requirement (${minIelts})`);
        } else if (userIelts >= minIelts) {
          score += 12;
          reasons.push(`IELTS score meets requirement (${minIelts})`);
        } else {
          score += 5;
          missing.push(`IELTS requirement: ${minIelts} (you have ${userIelts})`);
        }
      } else if (profile.toeflScore && toeflReq) {
        const minToefl = parseInt(toeflReq.minimumValue);
        const userToefl = parseInt(profile.toeflScore.toString());

        if (userToefl >= minToefl + 10) {
          score += 15;
          reasons.push(`TOEFL score ${userToefl} exceeds requirement (${minToefl})`);
        } else if (userToefl >= minToefl) {
          score += 12;
          reasons.push(`TOEFL score meets requirement (${minToefl})`);
        } else {
          score += 5;
          missing.push(`TOEFL requirement: ${minToefl} (you have ${userToefl})`);
        }
      }
    } else if (ieltsReq || toeflReq) {
      score += 5;
      missing.push('English proficiency test required (IELTS/TOEFL)');
    }

    // GRE/GMAT for graduate programs
    if (program.degree === 'Master' || program.degree === 'PhD') {
      const greReq = program.requirements.find(
        (r: any) => r.type === 'Test Score' && r.name === 'GRE',
      );
      const gmatReq = program.requirements.find(
        (r: any) => r.type === 'Test Score' && r.name === 'GMAT',
      );

      if (profile.greScore && greReq) {
        const minGre = parseInt(greReq.minimumValue);
        const userGre = parseInt(profile.greScore.toString());

        if (userGre >= minGre + 10) {
          score += 15;
          reasons.push(`GRE score ${userGre} exceeds requirement (${minGre})`);
        } else if (userGre >= minGre) {
          score += 12;
          reasons.push(`GRE score meets requirement (${minGre})`);
        } else {
          score += 5;
          missing.push(`GRE requirement: ${minGre} (you have ${userGre})`);
        }
      } else if (profile.gmatScore && gmatReq) {
        const minGmat = parseInt(gmatReq.minimumValue);
        const userGmat = parseInt(profile.gmatScore.toString());

        if (userGmat >= minGmat + 50) {
          score += 15;
          reasons.push(`GMAT score ${userGmat} exceeds requirement (${minGmat})`);
        } else if (userGmat >= minGmat) {
          score += 12;
          reasons.push(`GMAT score meets requirement (${minGmat})`);
        } else {
          score += 5;
          missing.push(`GMAT requirement: ${minGmat} (you have ${userGmat})`);
        }
      } else if (greReq && !greReq.isRequired) {
        score += 8;
        reasons.push('GRE optional for this program');
      }
    }

    // If no test score requirements or provided, give base score
    if (reasons.length === 0 && missing.length === 0) {
      score += 20;
    }

    return { score, reasons, missing };
  }

  private calculateBudgetMatch(profile: any, program: any) {
    let score = 0;
    const reasons: string[] = [];

    if (!program.costs || program.costs.length === 0) {
      return { score: 10, reasons: ['Cost information not available'] };
    }

    const cost = program.costs[0];
    const tuition = parseFloat(cost.tuitionFee.toString());

    if (profile.budgetMax) {
      const budget = parseFloat(profile.budgetMax.toString());

      // Rough currency conversion for comparison (simplified)
      const convertedTuition = this.roughConvertToUSD(tuition, cost.currency);
      const convertedBudget = this.roughConvertToUSD(budget, profile.budgetCurrency || 'USD');

      if (convertedTuition <= convertedBudget * 0.8) {
        score += 15;
        reasons.push('Well within your budget');
      } else if (convertedTuition <= convertedBudget) {
        score += 12;
        reasons.push('Fits your budget');
      } else if (convertedTuition <= convertedBudget * 1.2) {
        score += 8;
        reasons.push('Slightly above budget (scholarships may help)');
      } else {
        score += 3;
        reasons.push('Above budget (consider scholarships)');
      }
    } else {
      score += 8;
      reasons.push(`Tuition: ${cost.currency} ${tuition.toLocaleString()}`);
    }

    return { score, reasons };
  }

  private calculatePreferenceMatch(profile: any, program: any) {
    let score = 0;
    const reasons: string[] = [];

    // Country preference
    if (
      profile.preferredStudyCountries &&
      profile.preferredStudyCountries.includes(program.university.country.code3)
    ) {
      score += 5;
      reasons.push(`Located in ${program.university.country.name} (your preferred country)`);
    }

    // Field preference
    if (profile.preferredFields && profile.preferredFields.includes(program.field)) {
      score += 5;
      reasons.push(`Matches your field of interest (${program.field})`);
    }

    // University ranking
    if (program.university.ranking <= 50) {
      score += 5;
      reasons.push(`Top 50 university (Rank #${program.university.ranking})`);
    } else if (program.university.ranking <= 100) {
      score += 3;
      reasons.push(`Top 100 university (Rank #${program.university.ranking})`);
    }

    return { score, reasons };
  }

  private determineMatchCategory(
    acceptanceRate: number | null,
    matchScore: number,
    academicScore: number,
  ): 'reach' | 'target' | 'safety' {
    if (!acceptanceRate) {
      return matchScore >= 70 ? 'target' : 'reach';
    }

    // Reach: Low acceptance rate OR low match score OR low academic score
    if (acceptanceRate < 15 || matchScore < 60 || academicScore < 25) {
      return 'reach';
    }

    // Safety: High acceptance rate AND high match score AND high academic score
    if (acceptanceRate > 40 && matchScore >= 80 && academicScore >= 35) {
      return 'safety';
    }

    // Target: Everything else
    return 'target';
  }

  private checkEducationLevelMatch(currentEducation: string, requiredDegree: string): boolean {
    const educationLevels: Record<string, number> = {
      high_school: 1,
      bachelors: 2,
      masters: 3,
      phd: 4,
    };

    const requiredLevels: Record<string, number> = {
      Bachelor: 1, // Requires high school
      Master: 2, // Requires bachelors
      PhD: 3, // Requires masters
    };

    const userLevel = educationLevels[currentEducation] || 0;
    const requiredLevel = requiredLevels[requiredDegree] || 0;

    return userLevel >= requiredLevel;
  }

  private roughConvertToUSD(amount: number, currency: string): number {
    const rates: Record<string, number> = {
      USD: 1.0,
      GBP: 1.27,
      EUR: 1.08,
      CAD: 0.74,
      AUD: 0.66,
      SGD: 0.75,
      CHF: 1.13,
      SEK: 0.096,
      JPY: 0.0067,
    };

    return amount * (rates[currency] || 1.0);
  }

  private mapStudyLevelToDegree(studyLevel: string): string {
    const mapping: Record<string, string> = {
      bachelors: 'Bachelor',
      masters: 'Master',
      phd: 'PhD',
    };

    return mapping[studyLevel] || studyLevel;
  }

  private getHighestEducation(educationHistory: any[]) {
    const hierarchy: Record<string, number> = {
      phd: 5,
      masters: 4,
      bachelors: 3,
      diploma: 2,
      high_school: 1,
    };

    return educationHistory.reduce((max, edu) => {
      const current = hierarchy[edu.degree.toLowerCase()] || 0;
      const maximum = hierarchy[max.degree.toLowerCase()] || 0;
      return current > maximum ? edu : max;
    });
  }
}
