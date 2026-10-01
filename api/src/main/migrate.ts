import 'dotenv/config'
import path from 'node:path'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { db, pool } from '../infrastructure/database/client'

async function main() {
  const folder = path.join(__dirname, '../../drizzle')
  await migrate(db, { migrationsFolder: folder })
  console.log('Migrações aplicadas.')
  await pool.end()
}

main().catch(async (error) => {
  console.error(error)
  await pool.end()
  process.exit(1)
})
