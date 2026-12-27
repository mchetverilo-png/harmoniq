import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiCookieAuth } from '@nestjs/swagger';
import { ApiErrors } from '../common/api-errors.decorator.js';
import { SessionGuard } from './session.guard.js';

/** Маршрут лише для тих, хто увійшов. */
export const Private = () =>
  applyDecorators(
    UseGuards(SessionGuard),
    ApiCookieAuth(),
    ApiErrors({ 401: 'Not logged in' }),
  );
