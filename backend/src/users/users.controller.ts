import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import {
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
import {
  AuthorDto,
  AuthorsPageDto,
  AuthorsQueryDto,
  CurrentUserDto,
  toCurrentUser,
  UpdateProfileDto,
} from './user.dto.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Authors with at least one article, page by page' })
  @ApiOkResponse({ type: AuthorsPageDto })
  @ApiErrors({ 400: 'Wrong query parameters' })
  list(@Query() query: AuthorsQueryDto) {
    return this.users.listAuthors(query);
  }

  @Get('me')
  @Private()
  @ApiOperation({ summary: 'The current user' })
  @ApiOkResponse({ type: CurrentUserDto })
  me(@CurrentUser() user: User) {
    return toCurrentUser(user);
  }

  @Patch('me')
  @Private()
  @PhotoForm('avatar')
  @ApiOperation({ summary: 'Change your name or photo' })
  @ApiOkResponse({ type: CurrentUserDto })
  @ApiErrors({ 400: 'Wrong data' })
  async updateMe(
    @CurrentUser() user: User,
    @Body() { name }: UpdateProfileDto,
    @UploadedPhoto('avatar') avatar: Photo | undefined,
  ) {
    return toCurrentUser(await this.users.update(user, name, avatar));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Public profile of a user' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AuthorDto })
  @ApiErrors({ 404: 'No such user' })
  findOne(@IdParam() id: string) {
    return this.users.findAuthor(id);
  }
}
