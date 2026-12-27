import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsEmpty, IsString, Length, MaxLength } from 'class-validator';
import { CleanText } from '../common/clean-text.decorator.js';

export class LoginDto {
  @ApiProperty({ example: 'anna@example.com', maxLength: 64 })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @MaxLength(64, { message: 'Email must be at most 64 characters' })
  @IsEmail({}, { message: 'Enter a valid email' })
  email: string;

  @ApiProperty({ example: 'correct horse', minLength: 8, maxLength: 64 })
  @Length(8, 64, { message: 'Password must be 8-64 characters' })
  @IsString({ message: 'Password must be 8-64 characters' })
  password: string;
}

export class RegisterDto extends LoginDto {
  @ApiProperty({ example: 'Anna', minLength: 2, maxLength: 32 })
  @CleanText()
  @Length(2, 32, { message: 'Name must be 2-32 characters' })
  @IsString({ message: 'Name must be 2-32 characters' })
  name: string;

  // сам файл приходить окремо, тут лише опис для Swagger
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'JPEG, PNG or WebP, up to 1 MB',
  })
  @IsEmpty({ message: 'Send the avatar as a file' })
  avatar?: unknown;
}
