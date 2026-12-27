import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsUrl,
  Matches,
  Max,
  Min,
  ValidateIf,
  validateSync,
} from 'class-validator';

export class Env {
  @Type(() => Number)
  @IsInt({ message: 'PORT must be a whole number' })
  @Min(1, { message: 'PORT must be between 1 and 65535' })
  @Max(65535, { message: 'PORT must be between 1 and 65535' })
  PORT: number = 3000;

  // браузер надсилає origin без слеша в кінці, тому зайве відрізаємо
  @Transform(({ value }) =>
    typeof value === 'string' && URL.canParse(value)
      ? new URL(value).origin
      : value,
  )
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false,
    },
    { message: 'FRONTEND_URL is required, for example http://localhost:5173' },
  )
  FRONTEND_URL: string;

  @Matches(/^postgres(ql)?:\/\/\S+$/, {
    message:
      'DATABASE_URL is required, for example postgres://user:password@localhost:5432/harmoniq',
  })
  DATABASE_URL: string;

  @Type(() => Number)
  @IsInt({ message: 'SESSION_TTL_DAYS must be a whole number of days' })
  @Min(1, { message: 'SESSION_TTL_DAYS must be at least 1' })
  SESSION_TTL_DAYS: number = 30;

  // локально фото лягають у папку uploads, на справжньому сайті так не можна
  @ValidateIf((env: Env) => String(env.FRONTEND_URL).startsWith('https:'))
  @IsNotEmpty({
    message: 'BLOB_READ_WRITE_TOKEN is required when the site works over https',
  })
  BLOB_READ_WRITE_TOKEN?: string;
}

export function validateEnv(raw: Record<string, unknown>): Env {
  // порожній рядок у .env - це те саме, що змінної немає
  const filled = Object.fromEntries(
    Object.entries(raw).filter(([, value]) => value !== ''),
  );
  const env = plainToInstance(Env, filled, { exposeDefaultValues: true });
  const errors = validateSync(env);

  if (errors.length > 0) {
    const lines = errors.map(
      (error) => `- ${Object.values(error.constraints ?? {})[0]}`,
    );
    throw new Error(`Check the .env file:\n${lines.join('\n')}`);
  }
  return env;
}
