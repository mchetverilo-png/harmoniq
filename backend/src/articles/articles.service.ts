import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { PhotoStorage } from '../photos/photo-storage.js';
import type { Photo } from '../photos/photo.js';
import type { User } from '../users/user.entity.js';
import type {
  ArticlesQueryDto,
  CreateArticleDto,
  UpdateArticleDto,
} from './article.dto.js';
import { toArticleCard } from './article.dto.js';
import { Article } from './article.entity.js';
import { SavedArticle } from './saved-article.entity.js';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article) private readonly articles: Repository<Article>,
    private readonly photos: PhotoStorage,
  ) {}

  async list(
    { page, limit, category, sort }: ArticlesQueryDto,
    authorId?: string,
  ) {
    const direction = sort === 'newest' ? 'DESC' : 'ASC';
    const query = this.articles
      .createQueryBuilder('article')
      .innerJoinAndSelect('article.author', 'author');

    if (authorId) query.where({ authorId });

    if (category === 'popular') {
      query
        .addSelect(
          (saves) =>
            saves
              .select('count(*)')
              .from(SavedArticle, 'saved')
              .where('saved.article_id = article.id'),
          'saves',
        )
        .orderBy('saves', 'DESC');
    }

    const [articles, total] = await query
      .addOrderBy('article.publishedOn', direction)
      // однакові дати: без цього стаття могла б потрапити на дві сторінки
      .addOrderBy('article.createdAt', direction)
      .addOrderBy('article.id', direction)
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();

    return { items: articles.map(toArticleCard), total, page, limit };
  }

  async findOne(id: string) {
    const article = await this.articles.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!article) throw new NotFoundException('Article not found');
    return article;
  }

  /** Три випадкові статті, крім тієї, яку зараз читають. */
  async recommended(currentId: string) {
    const articles = await this.articles
      .createQueryBuilder('article')
      .innerJoinAndSelect('article.author', 'author')
      .where({ id: Not(currentId) })
      .orderBy('random()')
      .limit(3)
      .getMany();
    return articles.map(toArticleCard);
  }

  async create(
    { title, text, publishedOn }: CreateArticleDto,
    photo: Photo,
    author: User,
  ) {
    return this.withPhoto(photo, (photoUrl) =>
      this.articles.save(
        this.articles.create({ title, text, publishedOn, photoUrl, author }),
      ),
    );
  }

  async update(
    id: string,
    { title, text, publishedOn }: UpdateArticleDto,
    photo: Photo | undefined,
    user: User,
  ) {
    const article = await this.findOwn(id, user);
    const changes = { title, text, publishedOn };

    if (!photo) {
      return this.articles.save(this.articles.merge(article, changes));
    }
    const oldPhotoUrl = article.photoUrl;
    const updated = await this.withPhoto(photo, (photoUrl) =>
      this.articles.save(
        this.articles.merge(article, { ...changes, photoUrl }),
      ),
    );
    await this.photos.remove(oldPhotoUrl);
    return updated;
  }

  async remove(id: string, user: User) {
    const article = await this.findOwn(id, user);
    await this.articles.delete(id);
    await this.photos.remove(article.photoUrl);
  }

  private async findOwn(id: string, user: User) {
    const article = await this.findOne(id);
    if (article.authorId !== user.id) {
      throw new ForbiddenException('This is not your article');
    }
    return article;
  }

  /** Зберігає фото, а якщо запис у базу не вдався, прибирає його. */
  private async withPhoto<T>(photo: Photo, write: (url: string) => Promise<T>) {
    const url = await this.photos.save(photo, 'articles');
    try {
      return await write(url);
    } catch (error) {
      await this.photos.remove(url);
      throw error;
    }
  }
}
