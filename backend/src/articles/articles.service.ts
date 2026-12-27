import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import type { ArticlesQueryDto } from './article.dto.js';
import { toArticleCard } from './article.dto.js';
import { Article } from './article.entity.js';
import { SavedArticle } from './saved-article.entity.js';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article) private readonly articles: Repository<Article>,
  ) {}

  async list({ page, limit, category, sort }: ArticlesQueryDto) {
    const direction = sort === 'newest' ? 'DESC' : 'ASC';
    const query = this.articles
      .createQueryBuilder('article')
      .innerJoinAndSelect('article.author', 'author');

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
}
