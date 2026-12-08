import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
@Injectable()
export class HrOnlyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<{ user?: { role: string } }>();
    if (req.user?.role !== 'HR')
      throw new ForbiddenException('Akses khusus role HR');
    return true;
  }
}
