import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './prisma/prisma.module';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { EmployeeClient } from './auth/employee.client';
import { JwtStrategy } from './auth/jwt.strategy';
import { AccountsController } from './internal/accounts.controller';
@Module({
  imports: [
    PrismaModule,
    PassportModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: {
          expiresIn: '15m',
          issuer: 'wfh-auth',
          audience: 'wfh-api',
        },
      }),
    }),
  ],
  controllers: [AuthController, AccountsController],
  providers: [AuthService, EmployeeClient, JwtStrategy],
})
export class AppModule {}
