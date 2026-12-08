import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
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
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!,
      algorithms: ['HS256'],
      issuer: 'wfh-auth',
      audience: 'wfh-api',
    });
  }
  async validate(payload: JwtPayload) {
    if (!payload.sub || !['HR', 'EMPLOYEE'].includes(payload.role))
      throw new UnauthorizedException();
    const employee = await this.prisma.employee.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });
    if (!employee?.isActive) throw new UnauthorizedException('Akun nonaktif');
    return {
      userId: employee.id,
      email: employee.email,
      role: employee.role.name,
      fullName: employee.fullName,
      employeeCode: employee.employeeCode,
      department: employee.department,
    };
  }
}
