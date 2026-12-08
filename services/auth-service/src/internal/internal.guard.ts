import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
@Injectable()
export class InternalGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const key = process.env.INTERNAL_API_KEY;
    const supplied = context
      .switchToHttp()
      .getRequest<Request>()
      .header('x-internal-key');
    if (
      !key ||
      !supplied ||
      Buffer.byteLength(key) !== Buffer.byteLength(supplied) ||
      !timingSafeEqual(Buffer.from(key), Buffer.from(supplied))
    ) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
