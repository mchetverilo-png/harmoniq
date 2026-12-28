import type { DataSourceOptions } from 'typeorm';
import { Article } from '../articles/article.entity.js';
import { SavedArticle } from '../articles/saved-article.entity.js';
import { Session } from '../auth/session.entity.js';
import { Subscription } from '../users/subscription.entity.js';
import { User } from '../users/user.entity.js';
import { CreateTables1798380336324 } from './migrations/1798380336324-CreateTables.js';
import { AddSubscriptions1798476924471 } from './migrations/1798476924471-AddSubscriptions.js';
import { ArticleTextToHtml1798477316351 } from './migrations/1798477316351-ArticleTextToHtml.js';

export const databaseOptions = (url: string) =>
  ({
    type: 'postgres',
    url,
    entities: [User, Session, Article, SavedArticle, Subscription],
    migrations: [
      CreateTables1798380336324,
      AddSubscriptions1798476924471,
      ArticleTextToHtml1798477316351,
    ],
    // gen_random_uuid є в самому Postgres, розширення не потрібні
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // таблиці змінюють тільки міграції
    synchronize: false,
  }) satisfies DataSourceOptions;
