import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import type { Env } from '../config/env.js';

export const SESSION_COOKIE = 'session';

@Injectable()
export class SessionCookie {
  private readonly options: CookieOptions;

  constructor(config: ConfigService<Env, true>) {
    this.options = {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      // локально сайт працює без https
      secure: config.get('FRONTEND_URL', { infer: true }).startsWith('https:'),
    };
  }

  set(response: Response, token: string, expires: Date) {
    response.cookie(SESSION_COOKIE, token, { ...this.options, expires });
  }

  clear(response: Response) {
    response.clearCookie(SESSION_COOKIE, this.options);
  }
}
