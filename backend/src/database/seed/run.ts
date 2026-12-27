import dataSource from '../data-source.js';
import { seed } from './seed.js';

const db = await dataSource.initialize();
await seed(db);
await db.destroy();
console.log('Test data is ready');
