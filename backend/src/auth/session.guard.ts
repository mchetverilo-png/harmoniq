import {
  createParamDecorator,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../users/user.entity.js';
import { SESSION_COOKIE } from './session-cookie.js';
import { SessionsService } from './sessions.service.js';

type RequestWithUser = Request & { user?: User };

/** Пускає далі лише з чинною сесією. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessions: SessionsService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token: unknown = request.cookies[SESSION_COOKIE];
    const user =
      typeof token === 'string' ? await this.sessions.findUser(token) : null;

    if (!user) throw new UnauthorizedException('Please log in');
    request.user = user;
    return true;
  }
}

/** Користувач, якого знайшов SessionGuard. */
export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<RequestWithUser>().user,
);
