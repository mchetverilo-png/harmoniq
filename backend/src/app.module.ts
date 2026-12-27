import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesModule } from './articles/articles.module.js';
import { AuthModule } from './auth/auth.module.js';
import { SessionsModule } from './auth/sessions.module.js';
import { validateEnv } from './config/env.js';
import type { Env } from './config/env.js';
import { databaseOptions } from './database/options.js';
import { HealthController } from './health/health.controller.js';
import { PhotosModule } from './photos/photos.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) =>
        databaseOptions(config.get('DATABASE_URL', { infer: true })),
    }),
    PhotosModule,
    SessionsModule,
    AuthModule,
    UsersModule,
    ArticlesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
