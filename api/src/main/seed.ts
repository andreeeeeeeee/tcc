import 'dotenv/config'
import { count, eq } from 'drizzle-orm'
import { PasswordHasher } from '../infrastructure/auth/PasswordHasher'
import { db, pool } from '../infrastructure/database/client'
import { cities, sports, users } from '../infrastructure/database/schema'

const initialCities = [
  { name: 'Rio Grande', state: 'RS' },
  { name: 'Pelotas', state: 'RS' },
  { name: 'São José do Norte', state: 'RS' },
  { name: 'Santa Vitória do Palmar', state: 'RS' },
  { name: 'Chuí', state: 'RS' },
]

const initialSports = ['Futsal', 'Voleibol', 'Basquete', 'Futebol', 'Handebol']

async function main() {
  const [{ total: cityCount }] = await db.select({ total: count() }).from(cities)
  if (cityCount === 0) {
    await db.insert(cities).values(initialCities)
    console.log('Cidades inseridas.')
  }

  const [{ total: sportCount }] = await db.select({ total: count() }).from(sports)
  if (sportCount === 0) {
    await db.insert(sports).values(initialSports.map((name) => ({ name })))
    console.log('Esportes inseridos.')
  }

  const adminEmail = 'admin@integra.local'
  const [admin] = await db.select().from(users).where(eq(users.email, adminEmail))
  if (!admin) {
    const [rioGrande] = await db.select().from(cities).where(eq(cities.name, 'Rio Grande'))
    if (!rioGrande) throw new Error('Cidade Rio Grande não encontrada.')
    const passwords = new PasswordHasher()
    await db.insert(users).values({
      name: 'Administrador',
      phone: '53900000000',
      email: adminEmail,
      passwordHash: await passwords.hash('admin123'),
      role: 'admin',
      cityId: rioGrande.id,
    })
    console.log('Administrador criado: admin@integra.local / admin123')
  }

  await pool.end()
}

main().catch(async (error) => {
  console.error(error)
  await pool.end()
  process.exit(1)
})
