import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Validation failed' })
  message: string;

  @ApiPropertyOptional({
    description: 'Only for validation errors: field name and what is wrong',
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { email: 'email must be an email' },
  })
  errors?: Record<string, string>;
}
