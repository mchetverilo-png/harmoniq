import { Body, Controller, HttpCode, Post, Res } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ApiErrors } from '../common/api-errors.decorator.js';
import { CurrentUserDto, toCurrentUser } from '../users/user.dto.js';
import type { User } from '../users/user.entity.js';
import { LoginDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { SessionCookie } from './session-cookie.js';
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
  @ApiOperation({ summary: 'Create an account and log in' })
  @ApiCreatedResponse({
    type: CurrentUserDto,
    description: 'The session token comes in an httpOnly cookie',
  })
  @ApiErrors({ 400: 'Wrong data', 409: 'The email is already registered' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.start(await this.auth.register(dto), response);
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

  private async start(user: User, response: Response) {
    const { token, expiresAt } = await this.sessions.create(user.id);
    this.cookie.set(response, token, expiresAt);
    return toCurrentUser(user);
  }
}
