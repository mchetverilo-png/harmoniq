import { Controller, Delete, Get, HttpCode, Post, Query } from '@nestjs/common';
import {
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
import { PageQueryDto } from '../common/page.dto.js';
import { User } from '../users/user.entity.js';
import { ArticlesPageDto } from './article.dto.js';
import { SavedArticlesService } from './saved-articles.service.js';

@ApiTags('bookmarks')
@Controller('users/me/saved')
@Private()
export class SavedArticlesController {
  constructor(private readonly saved: SavedArticlesService) {}

  @Get()
  @ApiOperation({ summary: 'Your saved articles, page by page' })
  @ApiOkResponse({ type: ArticlesPageDto })
  @ApiErrors({ 400: 'Wrong query parameters' })
  list(@CurrentUser() user: User, @Query() query: PageQueryDto) {
    return this.saved.list(user.id, query);
  }

  @Get('ids')
  @ApiOperation({
    summary: 'Only the ids, to mark saved articles in any list',
  })
  @ApiOkResponse({ schema: { type: 'array', items: { type: 'string' } } })
  ids(@CurrentUser() user: User) {
    return this.saved.ids(user.id);
  }

  @Post(':articleId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Save an article, saving it twice is fine' })
  @ApiParam({ name: 'articleId', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Saved' })
  @ApiErrors({ 404: 'No such article' })
  add(@CurrentUser() user: User, @IdParam('articleId') articleId: string) {
    return this.saved.add(user.id, articleId);
  }

  @Delete(':articleId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove an article from the saved ones' })
  @ApiParam({ name: 'articleId', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Removed' })
  @ApiErrors({ 404: 'Wrong id' })
  remove(@CurrentUser() user: User, @IdParam('articleId') articleId: string) {
    return this.saved.remove(user.id, articleId);
  }
}
