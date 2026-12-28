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
import { SubscriptionsService } from './subscriptions.service.js';
import { AuthorsPageDto } from './user.dto.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@ApiTags('subscriptions')
@Controller('users/me/subscriptions')
@Private()
export class SubscriptionsController {
  constructor(
    private readonly subscriptions: SubscriptionsService,
    private readonly users: UsersService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Authors you are subscribed to, page by page' })
  @ApiOkResponse({ type: AuthorsPageDto })
  @ApiErrors({ 400: 'Wrong query parameters' })
  list(@CurrentUser() user: User, @Query() query: PageQueryDto) {
    return this.users.listSubscriptions(user.id, query);
  }

  @Get('ids')
  @ApiOperation({ summary: 'Only the ids of these authors' })
  @ApiOkResponse({ schema: { type: 'array', items: { type: 'string' } } })
  ids(@CurrentUser() user: User) {
    return this.subscriptions.ids(user.id);
  }

  @Post(':authorId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Subscribe to an author, twice is fine' })
  @ApiParam({ name: 'authorId', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Subscribed' })
  @ApiErrors({ 400: 'It is you', 404: 'No such user' })
  add(@CurrentUser() user: User, @IdParam('authorId') authorId: string) {
    return this.subscriptions.add(user.id, authorId);
  }

  @Delete(':authorId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Unsubscribe from an author' })
  @ApiParam({ name: 'authorId', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Unsubscribed' })
  @ApiErrors({ 404: 'Wrong id' })
  remove(@CurrentUser() user: User, @IdParam('authorId') authorId: string) {
    return this.subscriptions.remove(user.id, authorId);
  }
}
