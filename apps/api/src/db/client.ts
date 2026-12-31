import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

export const createDb = (url: string) => drizzle(postgres(url));

export type Db = ReturnType<typeof createDb>;
