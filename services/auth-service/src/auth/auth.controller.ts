import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response, CookieOptions } from 'express';
import { AuthService, REFRESH_MAX_AGE } from './auth.service';
import { LoginDto } from './dto/login.dto';
import {
  AuthResponseDto,
  LogoutResponseDto,
  UserResponseDto,
} from './dto/auth-response.dto';
const COOKIE = 'wfh_refresh';
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  private options(): CookieOptions {
    return {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'strict',
      path: '/auth',
    };
  }
  private checkOrigin(req: Request) {
    const origin = req.header('origin');
    if (
      origin &&
      !(process.env.CORS_ORIGINS || 'http://localhost:5173')
        .split(',')
        .includes(origin)
    )
      throw new ForbiddenException('Origin tidak diizinkan');
  }
  private token(req: Request): string {
    return (
      req.headers.cookie
        ?.split(';')
        .map((value) => value.trim())
        .find((value) => value.startsWith(`${COOKIE}=`))
        ?.slice(COOKIE.length + 1) || ''
    );
  }
  @Post('login')
  @HttpCode(200)
  @ApiOkResponse({ type: AuthResponseDto })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponseDto> {
    this.checkOrigin(req);
    const result = await this.auth.login(dto);
    res.cookie(COOKIE, result.refreshToken, {
      ...this.options(),
      maxAge: REFRESH_MAX_AGE,
    });
    return result.body;
  }
  @Post('refresh')
  @HttpCode(200)
  @ApiOkResponse({ type: AuthResponseDto })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponseDto> {
    this.checkOrigin(req);
    const token = this.token(req);
    if (!token) throw new UnauthorizedException('Refresh token diperlukan');
    const result = await this.auth.refresh(token);
    res.cookie(COOKIE, result.refreshToken, {
      ...this.options(),
      expires: result.expiresAt,
    });
    return result.body;
  }
  @Post('logout')
  @HttpCode(200)
  @ApiOkResponse({ type: LogoutResponseDto })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LogoutResponseDto> {
    this.checkOrigin(req);
    const result = await this.auth.logout(this.token(req));
    res.clearCookie(COOKIE, this.options());
    return result;
  }
  @Get('me')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ type: UserResponseDto })
  me(
    @Req() req: Request & { user: { userId: string } },
  ): Promise<UserResponseDto> {
    return this.auth.me(req.user.userId);
  }
}
