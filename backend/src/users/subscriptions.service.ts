import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FOREIGN_KEY_VIOLATION, isDatabaseError } from '../database/errors.js';
import { Subscription } from './subscription.entity.js';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptions: Repository<Subscription>,
  ) {}

  async ids(subscriberId: string) {
    const rows = await this.subscriptions.find({
      select: { authorId: true },
      where: { subscriberId },
    });
    return rows.map(({ authorId }) => authorId);
  }

  async add(subscriberId: string, authorId: string) {
    if (subscriberId === authorId) {
      throw new BadRequestException('You cannot subscribe to yourself');
    }
    try {
      await this.subscriptions
        .createQueryBuilder()
        .insert()
        .values({ subscriberId, authorId })
        .orIgnore()
        .execute();
    } catch (error) {
      if (isDatabaseError(error, FOREIGN_KEY_VIOLATION)) {
        throw new NotFoundException('User not found');
      }
      throw error;
    }
  }

  async remove(subscriberId: string, authorId: string) {
    await this.subscriptions.delete({ subscriberId, authorId });
  }
}
