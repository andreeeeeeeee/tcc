import 'dotenv/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema'

const url = process.env.DATABASE_URL
if (!url) {
  throw new Error('Defina DATABASE_URL.')
}

export const pool = new pg.Pool({ connectionString: url })
export const db = drizzle(pool, { schema })
