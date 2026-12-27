import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Private } from '../auth/private.decorator.js';
import { CurrentUser } from '../auth/session.guard.js';
import { CurrentUserDto, toCurrentUser } from './user.dto.js';
import { User } from './user.entity.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  @Get('me')
  @Private()
  @ApiOperation({ summary: 'The current user' })
  @ApiOkResponse({ type: CurrentUserDto })
  me(@CurrentUser() user: User) {
    return toCurrentUser(user);
  }
}
