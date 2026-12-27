import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PhotoStorage } from '../photos/photo-storage.js';
import type { Photo } from '../photos/photo.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto, RegisterDto } from './auth.dto.js';
import { hashPassword, verifyPassword } from './password.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly photos: PhotoStorage,
  ) {}

  async register({ name, email, password }: RegisterDto, avatar?: Photo) {
    const passwordHash = await hashPassword(password);
    const avatarUrl = avatar ? await this.photos.save(avatar, 'avatars') : null;

    try {
      return await this.users.create({ name, email, passwordHash, avatarUrl });
    } catch (error) {
      if (avatarUrl) await this.photos.remove(avatarUrl);
      throw error;
    }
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
