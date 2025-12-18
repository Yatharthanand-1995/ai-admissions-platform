import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { ProfileModule } from './modules/profile/profile.module';
import { JourneyModule } from './modules/journey/journey.module';
import { ScholarshipsModule } from './modules/scholarships/scholarships.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    CacheModule.register({
      isGlobal: true,
      ttl: 3600000, // 1 hour default TTL (in milliseconds)
      max: 1000, // Maximum number of items in cache
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProgramsModule,
    ProfileModule,
    JourneyModule,
    ScholarshipsModule,
    NotificationsModule,
    DocumentsModule,
  ],
})
export class AppModule {}
