import { ApiProperty } from '@nestjs/swagger';
import type { User } from './user.entity.js';

/** Те, що про людину бачать усі. */
export class PublicUserDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Anna Kovalenko' })
  name: string;

  @ApiProperty({ type: String, nullable: true })
  avatarUrl: string | null;
}

/** Те, що людина бачить про себе. */
export class CurrentUserDto extends PublicUserDto {
  @ApiProperty({ example: 'anna@example.com' })
  email: string;
}

export const toPublicUser = ({ id, name, avatarUrl }: User): PublicUserDto => ({
  id,
  name,
  avatarUrl,
});

export const toCurrentUser = ({
  id,
  name,
  avatarUrl,
  email,
}: User): CurrentUserDto => ({ id, name, avatarUrl, email });
