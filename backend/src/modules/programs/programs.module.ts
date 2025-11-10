import { Module } from '@nestjs/common';
import { ProgramsController, UniversitiesController } from './programs.controller';
import { ProgramsService } from './programs.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ProgramsController, UniversitiesController],
  providers: [ProgramsService],
  exports: [ProgramsService],
})
export class ProgramsModule {}
