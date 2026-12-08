import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { HrOnlyGuard } from './roles.guard';
@Module({
  imports: [PassportModule],
  providers: [JwtStrategy, HrOnlyGuard],
  exports: [PassportModule, HrOnlyGuard],
})
export class AuthModule {}
