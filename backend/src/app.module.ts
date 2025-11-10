import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { ProfileModule } from './modules/profile/profile.module';
import { JourneyModule } from './modules/journey/journey.module';
import { ScholarshipsModule } from './modules/scholarships/scholarships.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProgramsModule,
    ProfileModule,
    JourneyModule,
    ScholarshipsModule,
  ],
})
export class AppModule {}
