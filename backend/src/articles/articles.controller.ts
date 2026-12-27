import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrors } from '../common/api-errors.decorator.js';
import { IdParam } from '../common/id-param.decorator.js';
import {
  ArticleCardDto,
  ArticleDto,
  ArticlesPageDto,
  ArticlesQueryDto,
  categories,
  CategoryDto,
  toArticle,
} from './article.dto.js';
import { ArticlesService } from './articles.service.js';

@ApiTags('articles')
@Controller()
export class ArticlesController {
  constructor(private readonly articles: ArticlesService) {}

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
}
