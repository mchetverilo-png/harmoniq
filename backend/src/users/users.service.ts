import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { SelectQueryBuilder } from 'typeorm';
import { Article } from '../articles/article.entity.js';
import { SavedArticle } from '../articles/saved-article.entity.js';
import { isDatabaseError, UNIQUE_VIOLATION } from '../database/errors.js';
import { PhotoStorage } from '../photos/photo-storage.js';
import type { Photo } from '../photos/photo.js';
import type { PageQueryDto } from '../common/page.dto.js';
import { Subscription } from './subscription.entity.js';
import { toPublicUser } from './user.dto.js';
import type { AuthorDto, AuthorsQueryDto } from './user.dto.js';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly photos: PhotoStorage,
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

  async update(user: User, name?: string, avatar?: Photo) {
    if (!avatar) return this.users.save({ ...user, name: name ?? user.name });

    const oldUrl = user.avatarUrl;
    const updated = await this.photos.saveWith(avatar, 'avatars', (avatarUrl) =>
      this.users.save({ ...user, name: name ?? user.name, avatarUrl }),
    );
    if (oldUrl) await this.photos.remove(oldUrl);
    return updated;
  }

  /** Ті, хто опублікував хоча б одну статтю. */
  async listAuthors({ page, limit, sort }: AuthorsQueryDto) {
    const query = this.authors().where(
      (author) =>
        `EXISTS ${author
          .subQuery()
          .select('1')
          .from(Article, 'article')
          .where('article.author_id = author.id')
          .getQuery()}`,
    );

    if (sort === 'popular') {
      query
        .addSelect(
          (saves) =>
            saves
              .select('count(*)')
              .from(SavedArticle, 'saved')
              .innerJoin('saved.article', 'article')
              .where('article.author_id = author.id'),
          'saves',
        )
        .orderBy('saves', 'DESC');
    }
    query.addOrderBy('author.name').addOrderBy('author.id');
    return this.toPage(query, { page, limit });
  }

  /** Спершу ті, на кого підписались останніми. */
  listSubscriptions(subscriberId: string, page: PageQueryDto) {
    const query = this.authors()
      .innerJoin(
        Subscription,
        'subscription',
        'subscription.author_id = author.id AND subscription.subscriber_id = :subscriberId',
        { subscriberId },
      )
      .orderBy('subscription.created_at', 'DESC')
      .addOrderBy('author.id');
    return this.toPage(query, page);
  }

  async findAuthor(id: string) {
    const [author] = await this.toAuthors(this.authors().where({ id }));
    if (!author) throw new NotFoundException('User not found');
    return author;
  }

  private authors() {
    return this.users
      .createQueryBuilder('author')
      .addSelect(
        (count) =>
          count
            .select('count(*)')
            .from(Article, 'article')
            .where('article.author_id = author.id'),
        'articles_count',
      );
  }

  private async toPage(
    query: SelectQueryBuilder<User>,
    { page, limit }: PageQueryDto,
  ) {
    query.offset((page - 1) * limit).limit(limit);
    const [items, total] = await Promise.all([
      this.toAuthors(query),
      query.getCount(),
    ]);
    return { items, total, page, limit };
  }

  private async toAuthors(query: SelectQueryBuilder<User>) {
    const { entities, raw } = await query.getRawAndEntities<{
      articles_count: string;
    }>();
    return entities.map((user, index): AuthorDto => ({
      ...toPublicUser(user),
      articlesCount: Number(raw[index].articles_count),
    }));
  }
}
