import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { Article } from './article.entity.js';
import { ArticlesController } from './articles.controller.js';
import { ArticlesService } from './articles.service.js';
import { SavedArticle } from './saved-article.entity.js';
import { SavedArticlesController } from './saved-articles.controller.js';
import { SavedArticlesService } from './saved-articles.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Article, SavedArticle]), UsersModule],
  controllers: [ArticlesController, SavedArticlesController],
  providers: [ArticlesService, SavedArticlesService],
})
export class ArticlesModule {}
