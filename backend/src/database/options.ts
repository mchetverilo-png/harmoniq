import type { DataSourceOptions } from 'typeorm';
import { Article } from '../articles/article.entity.js';
import { SavedArticle } from '../articles/saved-article.entity.js';
import { Session } from '../auth/session.entity.js';
import { User } from '../users/user.entity.js';
import { CreateTables1798380336324 } from './migrations/1798380336324-CreateTables.js';

export const databaseOptions = (url: string) =>
  ({
    type: 'postgres',
    url,
    entities: [User, Session, Article, SavedArticle],
    migrations: [CreateTables1798380336324],
    // gen_random_uuid є в самому Postgres, розширення не потрібні
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // таблиці змінюють тільки міграції
    synchronize: false,
  }) satisfies DataSourceOptions;
