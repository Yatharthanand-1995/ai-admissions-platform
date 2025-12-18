import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as mammoth from 'mammoth';

// pdf-parse has complex typing, use require
const pdfParse = require('pdf-parse');

export interface UploadDocumentDto {
  userId: string;
  type: string; // sop, cv, lor, transcript, essay
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
}

export interface DocumentAnalysis {
  extractedInfo: {
    name?: string;
    email?: string;
    phone?: string;
    education?: Array<{
      degree: string;
      institution: string;
      year?: number;
      gpa?: number;
      field?: string;
    }>;
    workExperience?: Array<{
      title: string;
      company: string;
      duration?: string;
      description?: string;
    }>;
    skills?: string[];
    achievements?: string[];
    testScores?: {
      ielts?: number;
      toefl?: number;
      gre?: number;
      gmat?: number;
    };
    nationality?: string;
    languages?: string[];
    researchInterests?: string[];
    careerGoals?: string;
  };
  score: number; // 0-100
  suggestions: string[];
  scholarshipMatches?: Array<{
    scholarshipId: string;
    scholarshipName: string;
    matchScore: number;
    matchReasons: string[];
  }>;
}

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private genAI: GoogleGenerativeAI;
  private readonly uploadDir: string;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    const apiKey = this.config.get('GEMINI_API_KEY');

    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.logger.log('Google Gemini AI client initialized');
    } else {
      this.logger.warn('GEMINI_API_KEY not provided. AI analysis disabled.');
    }

    this.uploadDir = this.config.get('UPLOAD_DIR', './uploads');
  }

  /**
   * Upload and process a document
   */
  async uploadDocument(data: UploadDocumentDto) {
    // Create document record
    const document = await this.prisma.document.create({
      data: {
        userId: data.userId,
        type: data.type,
        fileName: data.fileName,
        fileUrl: data.filePath,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        status: 'uploaded',
      },
    });

    // Process document asynchronously
    this.processDocument(document.id).catch((error) => {
      this.logger.error(`Failed to process document ${document.id}: ${error.message}`);
    });

    return document;
  }

  /**
   * Process document with AI analysis
   */
  private async processDocument(documentId: string) {
    try {
      // Update status to processing
      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: 'processing' },
      });

      const document = await this.prisma.document.findUnique({
        where: { id: documentId },
        include: { user: { include: { profile: true } } },
      });

      if (!document) {
        throw new Error('Document not found');
      }

      // Extract text from document
      const text = await this.extractText(document.fileUrl, document.mimeType);

      if (!text) {
        throw new Error('Failed to extract text from document');
      }

      // Analyze document with AI
      const analysis = await this.analyzeDocument(text, document.type, document.user);

      // Find matching scholarships based on extracted info
      const scholarshipMatches = await this.findMatchingScholarships(analysis.extractedInfo, document.user);

      // Update document with analysis results
      await this.prisma.document.update({
        where: { id: documentId },
        data: {
          status: 'scored',
          aiScore: analysis.score,
          aiSuggestions: analysis.suggestions.join('\n'),
          aiAnalysis: {
            ...analysis,
            scholarshipMatches,
          } as any,
        },
      });

      this.logger.log(`Successfully processed document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error processing document ${documentId}: ${error.message}`);

      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: 'uploaded' },
      });
    }
  }

  /**
   * Extract text from document file
   */
  private async extractText(filePath: string, mimeType: string): Promise<string> {
    try {
      const buffer = await fs.readFile(filePath);

      if (mimeType === 'application/pdf') {
        const data = await pdfParse(buffer);
        return data.text;
      } else if (
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'application/msword'
      ) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
      } else if (mimeType === 'text/plain') {
        return buffer.toString('utf-8');
      }

      throw new Error(`Unsupported file type: ${mimeType}`);
    } catch (error) {
      this.logger.error(`Error extracting text: ${error.message}`);
      throw error;
    }
  }

  /**
   * Analyze document using Google Gemini
   */
  private async analyzeDocument(text: string, docType: string, user: any): Promise<DocumentAnalysis> {
    if (!this.genAI) {
      throw new Error('Gemini AI not configured');
    }

    const systemPrompt = this.getAnalysisPrompt(docType);

    try {
      // Use Gemini 2.5 Flash model (latest, fast, and cost-effective)
      const model = this.genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' });

      const prompt = `${systemPrompt}\n\nAnalyze this document:\n\n${text.substring(0, 8000)}\n\nProvide your response as a valid JSON object with the following structure: {"extractedInfo": {...}, "score": 0-100, "suggestions": [...]}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const content = response.text();

      if (!content) {
        throw new Error('No content returned from AI analysis');
      }

      // Extract JSON from response (Gemini might include markdown code blocks)
      let jsonContent = content.trim();
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.replace(/^```json\n/, '').replace(/\n```$/, '');
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.replace(/^```\n/, '').replace(/\n```$/, '');
      }

      const parsedResult = JSON.parse(jsonContent);

      return {
        extractedInfo: parsedResult.extractedInfo || {},
        score: parsedResult.score || 0,
        suggestions: parsedResult.suggestions || [],
      };
    } catch (error) {
      this.logger.error(`AI analysis error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get analysis prompt based on document type
   */
  private getAnalysisPrompt(docType: string): string {
    const basePrompt = `You are an expert document analyst for university applications. Analyze the provided document and extract relevant information in JSON format.`;

    const prompts = {
      cv: `${basePrompt}

For a CV/Resume, extract:
- Personal information (name, email, phone, nationality)
- Education history (degrees, institutions, years, GPAs, fields)
- Work experience (titles, companies, durations, descriptions)
- Skills (technical and soft skills)
- Test scores (IELTS, TOEFL, GRE, GMAT, SAT, ACT)
- Languages spoken
- Achievements and awards

Provide:
1. extractedInfo: Complete structured data
2. score: Overall quality score (0-100) based on completeness, clarity, and relevance
3. suggestions: 3-5 specific improvement suggestions

Return JSON with keys: extractedInfo, score, suggestions`,

      sop: `${basePrompt}

For a Statement of Purpose, extract:
- Academic background and interests
- Research interests and topics
- Career goals and aspirations
- Reasons for choosing this program/university
- Relevant experience and achievements
- Key skills and qualifications

Provide:
1. extractedInfo: Structured data with researchInterests, careerGoals, education, achievements
2. score: Quality score (0-100) based on clarity, structure, motivation, and specificity
3. suggestions: 3-5 specific improvement suggestions

Return JSON with keys: extractedInfo, score, suggestions`,

      lor: `${basePrompt}

For a Letter of Recommendation, extract:
- Candidate's name and relationship to recommender
- Recommender's position and institution
- Key strengths and achievements mentioned
- Specific examples and anecdotes
- Skills and qualities highlighted
- Overall recommendation strength

Provide:
1. extractedInfo: Structured data with skills, achievements, strengths
2. score: Strength score (0-100) based on specificity, enthusiasm, and evidence
3. suggestions: 3-5 suggestions for strengthening the letter

Return JSON with keys: extractedInfo, score, suggestions`,

      transcript: `${basePrompt}

For an Academic Transcript, extract:
- Institution name
- Degree program and field
- GPA and grading scale
- Graduation year or expected graduation
- Relevant coursework and grades
- Academic standing (honors, dean's list, etc.)

Provide:
1. extractedInfo: Structured education data
2. score: Academic strength score (0-100) based on GPA, rigor, and consistency
3. suggestions: 3-5 observations about academic performance

Return JSON with keys: extractedInfo, score, suggestions`,
    };

    return prompts[docType] || prompts.cv;
  }

  /**
   * Find matching scholarships based on extracted document information
   */
  private async findMatchingScholarships(extractedInfo: any, user: any) {
    try {
      const scholarships = await this.prisma.scholarship.findMany({
        where: { isActive: true },
        include: { eligibilityCriteria: true },
      });

      const matches: Array<{
        scholarshipId: string;
        scholarshipName: string;
        matchScore: number;
        matchReasons: string[];
      }> = [];

      for (const scholarship of scholarships) {
        let matchScore = 0;
        const matchReasons: string[] = [];

        // Check nationality
        if (extractedInfo.nationality && scholarship.eligibilityCriteria.length > 0) {
          const nationalityEligible = scholarship.eligibilityCriteria.some(
            (e) => e.criteriaType === 'nationality' && e.criteriaValue === extractedInfo.nationality,
          );
          if (nationalityEligible) {
            matchScore += 25;
            matchReasons.push('Nationality matches eligibility criteria');
          }
        }

        // Check GPA
        if (extractedInfo.education && extractedInfo.education.length > 0) {
          const highestGPA = Math.max(...extractedInfo.education.map((e: any) => e.gpa || 0));
          const minGPA = scholarship.eligibilityCriteria.find((e) => e.criteriaName === 'min_gpa');

          if (minGPA && minGPA.criteriaValue && highestGPA >= parseFloat(minGPA.criteriaValue)) {
            matchScore += 25;
            matchReasons.push(`GPA (${highestGPA}) meets minimum requirement`);
          }
        }

        // Check test scores
        if (extractedInfo.testScores) {
          const ieltsReq = scholarship.eligibilityCriteria.find((e) => e.criteriaName === 'min_ielts');
          if (ieltsReq && ieltsReq.criteriaValue && extractedInfo.testScores.ielts >= parseFloat(ieltsReq.criteriaValue)) {
            matchScore += 15;
            matchReasons.push('IELTS score meets requirement');
          }

          const toeflReq = scholarship.eligibilityCriteria.find((e) => e.criteriaName === 'min_toefl');
          if (toeflReq && toeflReq.criteriaValue && extractedInfo.testScores.toefl >= parseInt(toeflReq.criteriaValue)) {
            matchScore += 15;
            matchReasons.push('TOEFL score meets requirement');
          }
        }

        // Check field of study
        if (extractedInfo.education && extractedInfo.education.length > 0) {
          const fields = extractedInfo.education.map((e: any) => e.field).filter(Boolean);
          const fieldMatch = scholarship.eligibilityCriteria.some(
            (e) => e.criteriaType === 'field_of_study' && e.criteriaValue && fields.includes(e.criteriaValue),
          );

          if (fieldMatch) {
            matchScore += 20;
            matchReasons.push('Field of study aligns with scholarship focus');
          }
        }

        // Add scholarships with score > 40
        if (matchScore >= 40) {
          matches.push({
            scholarshipId: scholarship.id,
            scholarshipName: scholarship.name,
            matchScore,
            matchReasons,
          });
        }
      }

      // Sort by match score descending
      matches.sort((a, b) => b.matchScore - a.matchScore);

      return matches.slice(0, 10); // Return top 10 matches
    } catch (error) {
      this.logger.error(`Error finding scholarship matches: ${error.message}`);
      return [];
    }
  }

  /**
   * Get all documents for a user
   */
  async getUserDocuments(userId: string) {
    return this.prisma.document.findMany({
      where: { userId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  /**
   * Get document by ID
   */
  async getDocument(documentId: string, userId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId, userId },
    });

    if (!document) {
      throw new BadRequestException('Document not found');
    }

    return document;
  }

  /**
   * Delete document
   */
  async deleteDocument(documentId: string, userId: string) {
    const document = await this.getDocument(documentId, userId);

    // Delete file from filesystem
    try {
      await fs.unlink(document.fileUrl);
    } catch (error) {
      this.logger.warn(`Failed to delete file: ${error.message}`);
    }

    // Delete database record
    await this.prisma.document.delete({
      where: { id: documentId },
    });

    return { message: 'Document deleted successfully' };
  }

  /**
   * Get comprehensive profile analysis based on all uploaded documents
   */
  async getComprehensiveAnalysis(userId: string) {
    const documents = await this.prisma.document.findMany({
      where: { userId, status: 'scored' },
      orderBy: { uploadedAt: 'desc' },
    });

    if (documents.length === 0) {
      return {
        overallScore: 0,
        documentScores: {},
        combinedInfo: {},
        scholarshipRecommendations: [],
        suggestions: ['Upload documents to receive a comprehensive analysis'],
      };
    }

    // Combine all extracted information
    const combinedInfo: any = {
      education: [],
      workExperience: [],
      skills: new Set(),
      achievements: [],
      testScores: {},
      researchInterests: [],
    };

    const documentScores: any = {};
    const allScholarshipMatches = new Map();

    for (const doc of documents) {
      documentScores[doc.type] = doc.aiScore;

      if (doc.aiAnalysis && typeof doc.aiAnalysis === 'object') {
        const analysis = doc.aiAnalysis as any;

        // Merge extracted info
        if (analysis.extractedInfo) {
          if (analysis.extractedInfo.education) {
            combinedInfo.education.push(...analysis.extractedInfo.education);
          }
          if (analysis.extractedInfo.workExperience) {
            combinedInfo.workExperience.push(...analysis.extractedInfo.workExperience);
          }
          if (analysis.extractedInfo.skills) {
            // Handle both array and object formats for skills
            if (Array.isArray(analysis.extractedInfo.skills)) {
              analysis.extractedInfo.skills.forEach((s: string) => combinedInfo.skills.add(s));
            } else if (typeof analysis.extractedInfo.skills === 'object') {
              // Extract skills from nested object structure
              const skillsObj = analysis.extractedInfo.skills as any;
              if (skillsObj.technical_skills) {
                if (Array.isArray(skillsObj.technical_skills)) {
                  skillsObj.technical_skills.forEach((s: string) => combinedInfo.skills.add(s));
                } else if (typeof skillsObj.technical_skills === 'object') {
                  Object.values(skillsObj.technical_skills).forEach((arr: any) => {
                    if (Array.isArray(arr)) {
                      arr.forEach((s: string) => combinedInfo.skills.add(s));
                    }
                  });
                }
              }
              if (skillsObj.soft_skills && Array.isArray(skillsObj.soft_skills)) {
                skillsObj.soft_skills.forEach((s: string) => combinedInfo.skills.add(s));
              }
              if (skillsObj.programming_languages && Array.isArray(skillsObj.programming_languages)) {
                skillsObj.programming_languages.forEach((s: string) => combinedInfo.skills.add(s));
              }
              if (skillsObj.frameworks && Array.isArray(skillsObj.frameworks)) {
                skillsObj.frameworks.forEach((s: string) => combinedInfo.skills.add(s));
              }
              if (skillsObj.cloud && Array.isArray(skillsObj.cloud)) {
                skillsObj.cloud.forEach((s: string) => combinedInfo.skills.add(s));
              }
              if (skillsObj.tools && Array.isArray(skillsObj.tools)) {
                skillsObj.tools.forEach((s: string) => combinedInfo.skills.add(s));
              }
            }
          }
          if (analysis.extractedInfo.achievements) {
            combinedInfo.achievements.push(...analysis.extractedInfo.achievements);
          }
          if (analysis.extractedInfo.testScores) {
            Object.assign(combinedInfo.testScores, analysis.extractedInfo.testScores);
          }
          if (analysis.extractedInfo.researchInterests) {
            // Handle both array and object formats for research interests
            if (Array.isArray(analysis.extractedInfo.researchInterests)) {
              combinedInfo.researchInterests.push(...analysis.extractedInfo.researchInterests);
            } else if (typeof analysis.extractedInfo.researchInterests === 'object') {
              // If it's an object, store it as-is or extract specific interests
              if (analysis.extractedInfo.researchInterests.specificInterests) {
                combinedInfo.researchInterests.push(...analysis.extractedInfo.researchInterests.specificInterests);
              }
            }
          }
        }

        // Aggregate scholarship matches
        if (analysis.scholarshipMatches) {
          for (const match of analysis.scholarshipMatches) {
            const existing = allScholarshipMatches.get(match.scholarshipId);
            if (!existing || match.matchScore > existing.matchScore) {
              allScholarshipMatches.set(match.scholarshipId, match);
            }
          }
        }
      }
    }

    combinedInfo.skills = Array.from(combinedInfo.skills);

    // Calculate overall score (average of all document scores)
    const scores = Object.values(documentScores) as number[];
    const overallScore = scores.length > 0
      ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
      : 0;

    // Get top scholarship recommendations
    const scholarshipRecommendations = Array.from(allScholarshipMatches.values())
      .sort((a: any, b: any) => b.matchScore - a.matchScore)
      .slice(0, 10);

    return {
      overallScore,
      documentScores,
      combinedInfo,
      scholarshipRecommendations,
      suggestions: this.generateComprehensiveSuggestions(documentScores, combinedInfo),
    };
  }

  /**
   * Generate comprehensive suggestions based on all documents
   */
  private generateComprehensiveSuggestions(documentScores: any, combinedInfo: any): string[] {
    const suggestions: string[] = [];

    // Check missing documents
    const requiredDocs = ['cv', 'sop'];
    const uploadedDocs = Object.keys(documentScores);

    for (const doc of requiredDocs) {
      if (!uploadedDocs.includes(doc)) {
        suggestions.push(`Upload your ${doc.toUpperCase()} to complete your application profile`);
      }
    }

    // Check for low scores
    for (const [type, score] of Object.entries(documentScores)) {
      if ((score as number) < 60) {
        suggestions.push(`Consider improving your ${type.toUpperCase()} (current score: ${score}/100)`);
      }
    }

    // Check for missing information
    if (!combinedInfo.testScores || Object.keys(combinedInfo.testScores).length === 0) {
      suggestions.push('Add your test scores (IELTS/TOEFL/GRE/GMAT) to improve scholarship matches');
    }

    if (!combinedInfo.workExperience || combinedInfo.workExperience.length === 0) {
      suggestions.push('Consider highlighting any work or internship experience');
    }

    if (suggestions.length === 0) {
      suggestions.push('Your profile looks strong! Review scholarship recommendations and start applying.');
    }

    return suggestions.slice(0, 5);
  }
}
