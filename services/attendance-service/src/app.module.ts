import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AttendancesModule } from './attendances/attendances.module';
import { AuthModule } from './auth/auth.module';
import { MinioModule } from './minio/minio.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    MinioModule,
    AttendancesModule,
  ],
})
export class AppModule {}
