import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';

function collect(
  errors: ValidationError[],
  parent = '',
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const error of errors) {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const [message] = Object.values(error.constraints ?? {});
    if (message) result[field] = message;
    Object.assign(result, collect(error.children ?? [], field));
  }
  return result;
}

export const createValidationPipe = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) =>
      new BadRequestException({
        message: 'Validation failed',
        errors: collect(errors),
      }),
  });
