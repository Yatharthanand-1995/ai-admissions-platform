import { Module } from '@nestjs/common';
import { ScholarshipsController } from './scholarships.controller';
import { ScholarshipsService } from './scholarships.service';
import { MatchingService } from './matching.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ScholarshipsController],
  providers: [ScholarshipsService, MatchingService],
  exports: [ScholarshipsService, MatchingService],
})
export class ScholarshipsModule {}
