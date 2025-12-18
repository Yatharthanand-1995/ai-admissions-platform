import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DocumentsService } from './documents.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs/promises';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  private readonly uploadDir = './uploads';

  constructor(private documentsService: DocumentsService) {
    // Ensure upload directory exists
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
    }
  }

  /**
   * Upload a document
   * POST /api/v1/documents/upload
   */
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
      fileFilter: (req, file, cb) => {
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
        ];

        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'), false);
        }
      },
    }),
  )
  async uploadDocument(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Extract document type from request (you might want to add this as a form field)
    // For now, we'll try to infer from filename
    const docType = this.inferDocType(file.originalname);

    const document = await this.documentsService.uploadDocument({
      userId: user.sub,
      type: docType,
      fileName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      mimeType: file.mimetype,
    });

    return {
      message: 'Document uploaded successfully',
      document: {
        id: document.id,
        type: document.type,
        fileName: document.fileName,
        fileSize: document.fileSize,
        uploadedAt: document.uploadedAt,
        status: document.status,
      },
    };
  }

  /**
   * Get all user documents
   * GET /api/v1/documents
   */
  @Get()
  async getUserDocuments(@CurrentUser() user: any) {
    const documents = await this.documentsService.getUserDocuments(user.sub);

    return {
      documents: documents.map((doc) => ({
        id: doc.id,
        type: doc.type,
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        uploadedAt: doc.uploadedAt,
        status: doc.status,
        aiScore: doc.aiScore,
        aiSuggestions: doc.aiSuggestions,
      })),
    };
  }

  /**
   * Get specific document with full analysis
   * GET /api/v1/documents/:id
   */
  @Get(':id')
  async getDocument(@CurrentUser() user: any, @Param('id') id: string) {
    const document = await this.documentsService.getDocument(id, user.sub);

    return {
      document: {
        id: document.id,
        type: document.type,
        fileName: document.fileName,
        fileSize: document.fileSize,
        uploadedAt: document.uploadedAt,
        status: document.status,
        aiScore: document.aiScore,
        aiSuggestions: document.aiSuggestions,
        aiAnalysis: document.aiAnalysis,
      },
    };
  }

  /**
   * Delete a document
   * DELETE /api/v1/documents/:id
   */
  @Delete(':id')
  async deleteDocument(@CurrentUser() user: any, @Param('id') id: string) {
    return this.documentsService.deleteDocument(id, user.sub);
  }

  /**
   * Get comprehensive analysis of all documents
   * GET /api/v1/documents/analysis/comprehensive
   */
  @Get('analysis/comprehensive')
  async getComprehensiveAnalysis(@CurrentUser() user: any) {
    const analysis = await this.documentsService.getComprehensiveAnalysis(user.sub);

    return {
      analysis,
      message:
        analysis.scholarshipRecommendations.length > 0
          ? `Found ${analysis.scholarshipRecommendations.length} scholarship matches based on your documents`
          : 'Upload more documents to receive scholarship recommendations',
    };
  }

  /**
   * Infer document type from filename
   */
  private inferDocType(filename: string): string {
    const lower = filename.toLowerCase();

    if (lower.includes('cv') || lower.includes('resume')) {
      return 'cv';
    } else if (lower.includes('sop') || lower.includes('statement') || lower.includes('purpose')) {
      return 'sop';
    } else if (lower.includes('lor') || lower.includes('recommendation')) {
      return 'lor';
    } else if (lower.includes('transcript') || lower.includes('grade')) {
      return 'transcript';
    } else if (lower.includes('essay')) {
      return 'essay';
    }

    return 'cv'; // default
  }
}
