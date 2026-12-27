import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsEmpty,
  IsIn,
  IsISO8601,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { CleanText } from '../common/clean-text.decorator.js';
import { PageDto, PageQueryDto } from '../common/page.dto.js';
import { PublicUserDto, toPublicUser } from '../users/user.dto.js';
import type { Article } from './article.entity.js';

export const categories = [
  { id: 'popular', name: 'Popular' },
  { id: 'general', name: 'All' },
] as const;

export type Category = (typeof categories)[number]['id'];

const categoryIds = categories.map(({ id }) => id);

export class CategoryDto {
  @ApiProperty({ enum: categoryIds })
  id: Category;

  @ApiProperty({ example: 'Popular' })
  name: string;
}

export class ArticlesQueryDto extends PageQueryDto {
  @ApiPropertyOptional({
    enum: categoryIds,
    default: 'general',
    description: 'popular: the most saved articles come first',
  })
  @IsIn(categoryIds)
  category: Category = 'general';

  @ApiPropertyOptional({
    enum: ['newest', 'oldest'],
    default: 'newest',
    description: 'By publication date',
  })
  @IsIn(['newest', 'oldest'])
  sort: 'newest' | 'oldest' = 'newest';
}

export class ArticleCardDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Ten quiet minutes a day' })
  title: string;

  @ApiProperty({ description: 'The beginning of the text' })
  excerpt: string;

  @ApiProperty({ format: 'uri' })
  photoUrl: string;

  @ApiProperty({ format: 'date', example: '2026-12-27' })
  publishedOn: string;

  @ApiProperty({ type: PublicUserDto })
  author: PublicUserDto;
}

export class ArticleDto extends ArticleCardDto {
  @ApiProperty()
  text: string;
}

export class ArticlesPageDto extends PageDto<ArticleCardDto> {
  @ApiProperty({ type: [ArticleCardDto] })
  items: ArticleCardDto[];
}

const DATE_MESSAGE = 'Date must be a real date in the format yyyy-mm-dd';

export class CreateArticleDto {
  @ApiProperty({ minLength: 3, maxLength: 48 })
  @CleanText()
  @Length(3, 48, { message: 'Title must be 3-48 characters' })
  @IsString({ message: 'Title must be 3-48 characters' })
  title: string;

  @ApiProperty({ minLength: 100, maxLength: 4000 })
  @CleanText()
  @Length(100, 4000, { message: 'Text must be 100-4000 characters' })
  @IsString({ message: 'Text must be 100-4000 characters' })
  text: string;

  @ApiProperty({ format: 'date', example: '2026-12-27' })
  @IsISO8601({ strict: true }, { message: DATE_MESSAGE })
  @Matches(/^[12]\d{3}-\d{2}-\d{2}$/, { message: DATE_MESSAGE })
  publishedOn: string;

  // сам файл приходить окремо, тут лише опис для Swagger
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'JPEG, PNG or WebP, up to 1 MB',
  })
  @IsEmpty({ message: 'Send the photo as a file' })
  photo?: unknown;
}

// можна не передати поле, але не можна передати null
export class UpdateArticleDto extends PartialType(CreateArticleDto, {
  skipNullProperties: false,
}) {}

const EXCERPT_LENGTH = 160;

function excerptOf(text: string) {
  const line = text.replace(/\s+/g, ' ');
  if (line.length <= EXCERPT_LENGTH) return line;
  // обрізаємо по останньому цілому слову
  const cut = line.slice(0, EXCERPT_LENGTH + 1).replace(/\s\S*$/, '');
  return `${cut.slice(0, EXCERPT_LENGTH)}...`;
}

export const toArticleCard = (article: Article): ArticleCardDto => ({
  id: article.id,
  title: article.title,
  excerpt: excerptOf(article.text),
  photoUrl: article.photoUrl,
  publishedOn: article.publishedOn,
  author: toPublicUser(article.author),
});

export const toArticle = (article: Article): ArticleDto => ({
  ...toArticleCard(article),
  text: article.text,
});
