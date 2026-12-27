import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isDatabaseError, UNIQUE_VIOLATION } from '../database/errors.js';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.users.findOneBy({ email });
  }

  async create(
    data: Pick<User, 'name' | 'email' | 'passwordHash' | 'avatarUrl'>,
  ) {
    try {
      return await this.users.save(this.users.create(data));
    } catch (error) {
      // перевірка до запису пропустила б дві реєстрації в ту саму мить
      if (isDatabaseError(error, UNIQUE_VIOLATION)) {
        throw new ConflictException({
          message: 'This email is already registered',
          errors: { email: 'This email is already registered' },
        });
      }
      throw error;
    }
  }
}
