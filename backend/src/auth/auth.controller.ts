import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { ApiErrors } from '../common/api-errors.decorator.js';
import { PhotoForm, UploadedPhoto } from '../photos/photo-upload.js';
import type { Photo } from '../photos/photo.js';
import { CurrentUserDto, toCurrentUser } from '../users/user.dto.js';
import type { User } from '../users/user.entity.js';
import { LoginDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { SESSION_COOKIE, SessionCookie } from './session-cookie.js';
import { SessionsService } from './sessions.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionsService,
    private readonly cookie: SessionCookie,
  ) {}

  @Post('register')
  @PhotoForm('avatar')
  @ApiOperation({ summary: 'Create an account and log in' })
  @ApiCreatedResponse({
    type: CurrentUserDto,
    description: 'The session token comes in an httpOnly cookie',
  })
  @ApiErrors({ 400: 'Wrong data', 409: 'The email is already registered' })
  async register(
    @Body() dto: RegisterDto,
    @UploadedPhoto('avatar') avatar: Photo | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.start(await this.auth.register(dto, avatar), response);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Log in' })
  @ApiOkResponse({
    type: CurrentUserDto,
    description: 'The session token comes in an httpOnly cookie',
  })
  @ApiErrors({ 400: 'Wrong data', 401: 'Wrong email or password' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.start(await this.auth.login(dto), response);
  }

  // працює і зі старою сесією: вийти має вдаватися завжди
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Log out and end the session' })
  @ApiNoContentResponse({ description: 'The session no longer works' })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token: unknown = request.cookies[SESSION_COOKIE];
    if (typeof token === 'string') await this.sessions.remove(token);
    this.cookie.clear(response);
  }

  private async start(user: User, response: Response) {
    const { token, expiresAt } = await this.sessions.create(user.id);
    this.cookie.set(response, token, expiresAt);
    return toCurrentUser(user);
  }
}
