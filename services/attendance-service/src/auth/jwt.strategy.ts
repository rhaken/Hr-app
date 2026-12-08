import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  fullName: string;
  employeeCode: string;
  department: string | null;
}
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!,
      algorithms: ['HS256'],
      issuer: 'wfh-auth',
      audience: 'wfh-api',
    });
  }
  validate(payload: JwtPayload) {
    if (!payload.sub || !['HR', 'EMPLOYEE'].includes(payload.role))
      throw new UnauthorizedException();
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      fullName: payload.fullName,
      employeeCode: payload.employeeCode,
      department: payload.department,
    };
  }
}
