import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, Max, Min } from 'class-validator';
import { RegisterDto } from '../auth/auth.dto.js';
import { PageDto, PageQueryDto } from '../common/page.dto.js';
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

export class AuthorDto extends PublicUserDto {
  @ApiProperty({ example: 5 })
  articlesCount: number;
}

export class AuthorsPageDto extends PageDto<AuthorDto> {
  @ApiProperty({ type: [AuthorDto] })
  items: AuthorDto[];
}

export class AuthorsQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ minimum: 1, maximum: 50, default: 20 })
  @Type(() => Number)
  @Max(50)
  @Min(1)
  @IsInt()
  override limit: number = 20;

  @ApiPropertyOptional({
    enum: ['name', 'popular'],
    default: 'name',
    description: 'popular: authors whose articles are saved most often',
  })
  @IsIn(['name', 'popular'])
  sort: 'name' | 'popular' = 'name';
}

/** Те, що людина бачить про себе. */
export class CurrentUserDto extends PublicUserDto {
  @ApiProperty({ example: 'anna@example.com' })
  email: string;
}

// правила для імені й фото ті самі, що й під час реєстрації
export class UpdateProfileDto extends PartialType(
  PickType(RegisterDto, ['name', 'avatar']),
  { skipNullProperties: false },
) {}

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
