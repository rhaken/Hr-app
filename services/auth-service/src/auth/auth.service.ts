import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { EmployeeClient } from './employee.client';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto, UserResponseDto } from './dto/auth-response.dto';

export const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly employees: EmployeeClient,
  ) {}
  private async response(user: UserResponseDto): Promise<AuthResponseDto> {
    return {
      access_token: await this.jwt.signAsync({
        sub: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        department: user.department,
        employeeCode: user.employeeCode,
      }),
      expires_in: 900,
      user,
    };
  }
  async login(dto: LoginDto) {
    const user = await this.employees.find({ email: dto.email });
    const account = await this.prisma.account.findUnique({
      where: { employeeId: user.id },
    });
    if (!account || !(await bcrypt.compare(dto.password, account.passwordHash)))
      throw new UnauthorizedException('Email atau password salah');
    const refreshToken = randomBytes(48).toString('base64url');
    await this.prisma.session.create({
      data: {
        employeeId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_MAX_AGE),
      },
    });
    return { body: await this.response(user), refreshToken };
  }
  async refresh(token: string) {
    const tokenHash = hashToken(token);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
    });
    if (!session || session.revokedAt || session.expiresAt <= new Date())
      throw new UnauthorizedException('Sesi telah berakhir');
    const user = await this.employees.find({ id: session.employeeId });
    const refreshToken = randomBytes(48).toString('base64url');
    // Compare-and-swap makes a refresh token single-use, including concurrent requests.
    const rotated = await this.prisma.session.updateMany({
      where: {
        id: session.id,
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { tokenHash: hashToken(refreshToken) },
    });
    if (rotated.count !== 1)
      throw new UnauthorizedException('Refresh token sudah digunakan');
    return {
      body: await this.response(user),
      refreshToken,
      expiresAt: session.expiresAt,
    };
  }
  async logout(token: string) {
    await this.prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { message: 'Logout berhasil' };
  }
  async me(id: string) {
    return this.employees.find({ id });
  }
  async setPassword(employeeId: string, password: string, createOnly = false) {
    const passwordHash = await bcrypt.hash(password, 12);
    await this.prisma.$transaction(async (tx) => {
      if (createOnly) {
        await tx.account.upsert({
          where: { employeeId },
          create: { employeeId, passwordHash },
          update: {},
        });
      } else {
        await tx.account.upsert({
          where: { employeeId },
          create: { employeeId, passwordHash },
          update: { passwordHash },
        });
        await tx.session.updateMany({
          where: { employeeId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
    });
    return { message: 'Kredensial tersimpan' };
  }
}
