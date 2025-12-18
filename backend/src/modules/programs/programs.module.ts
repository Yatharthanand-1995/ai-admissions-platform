import { Module } from '@nestjs/common';
import { ProgramsController, UniversitiesController } from './programs.controller';
import { ProgramsService } from './programs.service';
import { RecommendationsService } from './recommendations.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ProgramsController, UniversitiesController],
  providers: [ProgramsService, RecommendationsService],
  exports: [ProgramsService, RecommendationsService],
})
export class ProgramsModule {}
