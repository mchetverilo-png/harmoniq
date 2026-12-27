import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { PageQueryDto } from '../common/page.dto.js';
import { FOREIGN_KEY_VIOLATION, isDatabaseError } from '../database/errors.js';
import { toArticleCard } from './article.dto.js';
import { SavedArticle } from './saved-article.entity.js';

@Injectable()
export class SavedArticlesService {
  constructor(
    @InjectRepository(SavedArticle)
    private readonly saved: Repository<SavedArticle>,
  ) {}

  /** Спершу те, що зберегли останнім. */
  async list(userId: string, { page, limit }: PageQueryDto) {
    const [rows, total] = await this.saved.findAndCount({
      where: { userId },
      relations: { article: { author: true } },
      order: { savedAt: 'DESC', articleId: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const items = rows.map(({ article }) => toArticleCard(article));
    return { items, total, page, limit };
  }

  async ids(userId: string) {
    const rows = await this.saved.find({
      select: { articleId: true },
      where: { userId },
    });
    return rows.map(({ articleId }) => articleId);
  }

  async add(userId: string, articleId: string) {
    try {
      await this.saved
        .createQueryBuilder()
        .insert()
        .values({ userId, articleId })
        .orIgnore()
        .execute();
    } catch (error) {
      if (isDatabaseError(error, FOREIGN_KEY_VIOLATION)) {
        throw new NotFoundException('Article not found');
      }
      throw error;
    }
  }

  async remove(userId: string, articleId: string) {
    await this.saved.delete({ userId, articleId });
  }
}
