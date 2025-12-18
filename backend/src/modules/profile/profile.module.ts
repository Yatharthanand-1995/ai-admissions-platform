import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { EducationService } from './education.service';
import { EducationController } from './education.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ProfileController, EducationController],
  providers: [ProfileService, EducationService],
  exports: [ProfileService, EducationService],
})
export class ProfileModule {}
