import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import type { LoginDto, RegisterDto } from './auth.dto.js';
import { hashPassword, verifyPassword } from './password.js';

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService) {}

  async register({ name, email, password }: RegisterDto) {
    return this.users.create({
      name,
      email,
      passwordHash: await hashPassword(password),
    });
  }

  async login({ email, password }: LoginDto) {
    const user = await this.users.findByEmail(email);
    const valid = await verifyPassword(password, user?.passwordHash);

    if (!user || !valid) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return user;
  }
}
