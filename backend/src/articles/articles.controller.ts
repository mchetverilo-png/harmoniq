import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Private } from '../auth/private.decorator.js';
import { CurrentUser } from '../auth/session.guard.js';
import { ApiErrors } from '../common/api-errors.decorator.js';
import { IdParam } from '../common/id-param.decorator.js';
import { PhotoForm, UploadedPhoto } from '../photos/photo-upload.js';
import type { Photo } from '../photos/photo.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import {
  ArticleCardDto,
  ArticleDto,
  ArticlesPageDto,
  ArticlesQueryDto,
  categories,
  CategoryDto,
  CreateArticleDto,
  toArticle,
  UpdateArticleDto,
} from './article.dto.js';
import { ArticlesService } from './articles.service.js';

@ApiTags('articles')
@Controller()
export class ArticlesController {
  constructor(
    private readonly articles: ArticlesService,
    private readonly users: UsersService,
  ) {}

  @Get('categories')
  @ApiOperation({ summary: 'Article categories for the filter' })
  @ApiOkResponse({ type: [CategoryDto] })
  categories() {
    return categories;
  }

  @Get('articles')
  @ApiOperation({ summary: 'Articles, page by page' })
  @ApiOkResponse({ type: ArticlesPageDto })
  @ApiErrors({ 400: 'Wrong query parameters' })
  list(@Query() query: ArticlesQueryDto) {
    return this.articles.list(query);
  }

  @Get('users/:id/articles')
  @ApiOperation({ summary: 'Articles of one author, page by page' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ArticlesPageDto })
  @ApiErrors({ 400: 'Wrong query parameters', 404: 'No such author' })
  async listByAuthor(@IdParam() id: string, @Query() query: ArticlesQueryDto) {
    await this.users.findAuthor(id);
    return this.articles.list(query, id);
  }

  @Get('articles/:id')
  @ApiOperation({ summary: 'One article with the full text' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ArticleDto })
  @ApiErrors({ 404: 'No such article' })
  async findOne(@IdParam() id: string) {
    return toArticle(await this.articles.findOne(id));
  }

  @Get('articles/:id/recommended')
  @ApiOperation({ summary: 'Three random articles, without the current one' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'The current article' })
  @ApiOkResponse({ type: [ArticleCardDto] })
  @ApiErrors({ 404: 'Wrong id' })
  recommended(@IdParam() id: string) {
    return this.articles.recommended(id);
  }

  @Post('articles')
  @Private()
  @PhotoForm('photo')
  @ApiOperation({ summary: 'Publish an article' })
  @ApiCreatedResponse({ type: ArticleDto })
  @ApiErrors({ 400: 'Wrong data' })
  async create(
    @Body() dto: CreateArticleDto,
    @UploadedPhoto('photo', { required: true }) photo: Photo,
    @CurrentUser() user: User,
  ) {
    return toArticle(await this.articles.create(dto, photo, user));
  }

  @Patch('articles/:id')
  @Private()
  @PhotoForm('photo')
  @ApiOperation({ summary: 'Change your article, only the given fields' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ArticleDto })
  @ApiErrors({
    400: 'Wrong data',
    403: 'Not your article',
    404: 'No such article',
  })
  async update(
    @IdParam() id: string,
    @Body() dto: UpdateArticleDto,
    @UploadedPhoto('photo') photo: Photo | undefined,
    @CurrentUser() user: User,
  ) {
    return toArticle(await this.articles.update(id, dto, photo, user));
  }

  @Delete('articles/:id')
  @Private()
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete your article together with its photo' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiErrors({ 403: 'Not your article', 404: 'No such article' })
  remove(@IdParam() id: string, @CurrentUser() user: User) {
    return this.articles.remove(id, user);
  }
}
