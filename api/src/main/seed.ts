import 'dotenv/config'
import { count, eq } from 'drizzle-orm'
import { PasswordHasher } from '../infrastructure/auth/PasswordHasher'
import { db, pool } from '../infrastructure/database/client'
import { describeMatch } from '../application/services/mappers'
import { cities, matches, notifications, registrations, sports, users } from '../infrastructure/database/schema'

const initialCities = [
  { name: 'Rio Grande', state: 'RS' },
  { name: 'Pelotas', state: 'RS' },
  { name: 'São José do Norte', state: 'RS' },
  { name: 'Santa Vitória do Palmar', state: 'RS' },
  { name: 'Chuí', state: 'RS' },
]

const initialSports = ['Futsal', 'Voleibol', 'Basquete', 'Futebol', 'Handebol']

function dateFromNow(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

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

  const adminEmail = 'admin@tcc.local'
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
    console.log('Administrador criado: admin@tcc.local / admin123')
  }

  const [rio] = await db.select().from(cities).where(eq(cities.name, 'Rio Grande'))
  if (!rio) throw new Error('Cidade Rio Grande não encontrada.')
  const passwords = new PasswordHasher()
  const passwordHash = await passwords.hash('senha123')
  const [pelotas] = await db.select().from(cities).where(eq(cities.name, 'Pelotas'))
  const [saoJose] = await db.select().from(cities).where(eq(cities.name, 'São José do Norte'))
  if (!pelotas || !saoJose) throw new Error('Cidades de demonstração não encontradas.')
  const demoUsers = [
    { name: 'Ana Costa', phone: '53911110001', email: 'ana@email.com', role: 'user', cityId: rio.id },
    { name: 'Bruno Lima', phone: '53911110002', email: 'bruno@email.com', role: 'user', cityId: rio.id },
    { name: 'Marina Admin', phone: '53911110003', email: 'admin@email.com', role: 'admin', cityId: rio.id },
    { name: 'Carla Dias', phone: '53911110004', email: 'carla@email.com', role: 'user', cityId: pelotas.id },
    { name: 'Diego Souza', phone: '53911110005', email: 'diego@email.com', role: 'user', cityId: rio.id },
    { name: 'Elena Rocha', phone: '53911110006', email: 'elena@email.com', role: 'user', cityId: rio.id },
    { name: 'Fabio Nunes', phone: '53911110007', email: 'fabio@email.com', role: 'user', cityId: saoJose.id },
  ]
  for (const person of demoUsers) {
    const [existing] = await db.select().from(users).where(eq(users.email, person.email))
    if (existing) continue
    await db.insert(users).values({ ...person, passwordHash })
    console.log(`Conta criada: ${person.email} / senha123`)
  }

  const [{ total: matchCount }] = await db.select({ total: count() }).from(matches)
  if (matchCount === 0) {
    const byEmail = async (email: string) => {
      const [row] = await db.select().from(users).where(eq(users.email, email))
      if (!row) throw new Error(`Usuário ${email} não encontrado.`)
      return row.id
    }
    const bySport = async (name: string) => {
      const [row] = await db.select().from(sports).where(eq(sports.name, name))
      if (!row) throw new Error(`Esporte ${name} não encontrado.`)
      return row.id
    }
    const ana = await byEmail('ana@email.com')
    const bruno = await byEmail('bruno@email.com')
    const carla = await byEmail('carla@email.com')
    const diego = await byEmail('diego@email.com')
    const elena = await byEmail('elena@email.com')
    const futsalDate = dateFromNow(1)
    const volleyballDate = dateFromNow(2)

    const inserted = await db.insert(matches).values([
      {
        organizerId: ana,
        sportId: await bySport('Futsal'),
        location: 'Ginásio do Cassino',
        date: futsalDate,
        time: '19:00',
        endTime: '21:00',
        minPlayers: 8,
        maxPlayers: 10,
        priceType: 'variable',
        totalPrice: '200.00',
        inviteLink: 'https://chat.whatsapp.com/exemplo',
        status: 'open',
      },
      {
        organizerId: bruno,
        sportId: await bySport('Voleibol'),
        location: 'SESC Rio Grande',
        date: volleyballDate,
        time: '20:00',
        endTime: '21:30',
        minPlayers: 4,
        maxPlayers: 4,
        priceType: 'fixed',
        pricePerPerson: '25.00',
        inviteLink: 'https://t.me/exemplo',
        status: 'open',
      },
      {
        organizerId: carla,
        sportId: await bySport('Basquete'),
        location: 'Quadra da Barrinha',
        date: dateFromNow(3),
        time: '18:30',
        endTime: '20:00',
        minPlayers: 6,
        maxPlayers: 10,
        priceType: 'fixed',
        pricePerPerson: '15.00',
        status: 'open',
      },
      {
        organizerId: diego,
        sportId: await bySport('Futebol'),
        location: 'Campo do Parque',
        date: dateFromNow(4),
        time: '16:00',
        endTime: '18:00',
        minPlayers: 10,
        maxPlayers: 14,
        priceType: 'variable',
        totalPrice: '280.00',
        status: 'open',
      },
      {
        organizerId: ana,
        sportId: await bySport('Handebol'),
        location: 'Ginásio do IFRS',
        date: dateFromNow(5),
        time: '21:00',
        endTime: '22:30',
        minPlayers: 7,
        maxPlayers: 10,
        priceType: 'variable',
        totalPrice: '150.00',
        status: 'cancelled',
      },
    ]).returning()

    const [futsal, volleyball, basketball, football, handball] = inserted
    await db.insert(registrations).values([
      { userId: ana, matchId: futsal.id, status: 'confirmed' },
      { userId: bruno, matchId: volleyball.id, status: 'confirmed' },
      { userId: carla, matchId: volleyball.id, status: 'confirmed' },
      { userId: diego, matchId: volleyball.id, status: 'confirmed' },
      { userId: elena, matchId: volleyball.id, status: 'confirmed' },
      { userId: ana, matchId: volleyball.id, status: 'waitlist' },
      { userId: carla, matchId: basketball.id, status: 'confirmed' },
      { userId: ana, matchId: basketball.id, status: 'confirmed' },
      { userId: diego, matchId: football.id, status: 'confirmed' },
      { userId: ana, matchId: handball.id, status: 'confirmed' },
    ])
    await db.insert(notifications).values([
      {
        userId: ana,
        matchId: futsal.id,
        type: 'withdrawal',
        message: `Paulo Mendes cancelou a inscrição na partida de ${describeMatch('Futsal', futsal.location, futsal.date, futsal.time, futsal.endTime)}.`,
        read: false,
      },
      {
        userId: bruno,
        matchId: volleyball.id,
        type: 'withdrawal',
        message: `Paulo Mendes cancelou a inscrição na partida de ${describeMatch('Voleibol', volleyball.location, volleyball.date, volleyball.time, volleyball.endTime)}.`,
        read: true,
      },
    ])
    console.log('Partidas de demonstração inseridas.')
  }

  await pool.end()
}

main().catch(async (error) => {
  console.error(error)
  await pool.end()
  process.exit(1)
})
