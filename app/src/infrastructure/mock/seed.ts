import { dateFromNow, describeMatch } from '../../domain/format'
import type {
  City,
  MatchStatus,
  Notification,
  PriceType,
  PublicUser,
  RegistrationStatus,
  Sport,
  UserRole,
} from '../../domain/types'

export interface InternalUser extends PublicUser {
  password: string
}

export interface InternalMatch {
  id: number
  sportId: number
  organizerId: number
  location: string
  date: string
  time: string
  endTime: string
  minPlayers: number
  maxPlayers: number
  priceType: PriceType
  totalPrice: number | null
  pricePerPerson: number | null
  inviteLink: string | null
  status: MatchStatus
}

export interface InternalRegistration {
  id: number
  userId: number
  matchId: number
  status: RegistrationStatus
  registeredAt: string
}

export interface SeedData {
  cities: City[]
  sports: Sport[]
  users: InternalUser[]
  matches: InternalMatch[]
  registrations: InternalRegistration[]
  notifications: Notification[]
}

function user(
  id: number,
  name: string,
  phone: string,
  email: string,
  role: UserRole,
  city: City,
): InternalUser {
  return { id, name, phone, email, password: 'senha123', role, city }
}

export function createSeedData(): SeedData {
  const cities: City[] = [
    { id: 1, name: 'Rio Grande', state: 'RS' },
    { id: 2, name: 'Pelotas', state: 'RS' },
    { id: 3, name: 'São José do Norte', state: 'RS' },
    { id: 4, name: 'Santa Vitória do Palmar', state: 'RS' },
    { id: 5, name: 'Chuí', state: 'RS' },
  ]
  const sports: Sport[] = [
    { id: 1, name: 'Futsal' },
    { id: 2, name: 'Voleibol' },
    { id: 3, name: 'Basquete' },
    { id: 4, name: 'Futebol' },
    { id: 5, name: 'Handebol' },
  ]
  const rio = cities[0]
  const pelotas = cities[1]
  const saoJose = cities[2]
  const ana = user(1, 'Ana Costa', '53911110001', 'ana@email.com', 'user', rio)
  const bruno = user(2, 'Bruno Lima', '53911110002', 'bruno@email.com', 'user', rio)
  const admin = user(3, 'Marina Admin', '53911110003', 'admin@email.com', 'admin', rio)
  const carla = user(4, 'Carla Dias', '53911110004', 'carla@email.com', 'user', pelotas)
  const diego = user(5, 'Diego Souza', '53911110005', 'diego@email.com', 'user', rio)
  const elena = user(6, 'Elena Rocha', '53911110006', 'elena@email.com', 'user', rio)
  const fabio = user(7, 'Fabio Nunes', '53911110007', 'fabio@email.com', 'user', saoJose)

  const futsal: InternalMatch = {
    id: 1,
    sportId: 1,
    organizerId: ana.id,
    location: 'Ginásio do Cassino',
    date: dateFromNow(1),
    time: '19:00',
    endTime: '21:00',
    minPlayers: 8,
    maxPlayers: 10,
    priceType: 'variable',
    totalPrice: 200,
    pricePerPerson: null,
    inviteLink: 'https://chat.whatsapp.com/exemplo',
    status: 'open',
  }
  const volleyball: InternalMatch = {
    id: 2,
    sportId: 2,
    organizerId: bruno.id,
    location: 'SESC Rio Grande',
    date: dateFromNow(2),
    time: '20:00',
    endTime: '21:30',
    minPlayers: 4,
    maxPlayers: 4,
    priceType: 'fixed',
    totalPrice: null,
    pricePerPerson: 25,
    inviteLink: 'https://t.me/exemplo',
    status: 'open',
  }
  const basketball: InternalMatch = {
    id: 3,
    sportId: 3,
    organizerId: carla.id,
    location: 'Quadra da Barrinha',
    date: dateFromNow(3),
    time: '18:30',
    endTime: '20:00',
    minPlayers: 6,
    maxPlayers: 10,
    priceType: 'fixed',
    totalPrice: null,
    pricePerPerson: 15,
    inviteLink: null,
    status: 'open',
  }
  const football: InternalMatch = {
    id: 4,
    sportId: 4,
    organizerId: diego.id,
    location: 'Campo do Parque',
    date: dateFromNow(4),
    time: '16:00',
    endTime: '18:00',
    minPlayers: 10,
    maxPlayers: 14,
    priceType: 'variable',
    totalPrice: 280,
    pricePerPerson: null,
    inviteLink: null,
    status: 'open',
  }
  const handball: InternalMatch = {
    id: 5,
    sportId: 5,
    organizerId: ana.id,
    location: 'Ginásio do IFRS',
    date: dateFromNow(5),
    time: '21:00',
    endTime: '22:30',
    minPlayers: 7,
    maxPlayers: 10,
    priceType: 'variable',
    totalPrice: 150,
    pricePerPerson: null,
    inviteLink: null,
    status: 'cancelled',
  }

  const registrations: InternalRegistration[] = [
    { id: 1, userId: ana.id, matchId: futsal.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 2, userId: bruno.id, matchId: volleyball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 3, userId: carla.id, matchId: volleyball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 4, userId: diego.id, matchId: volleyball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 5, userId: elena.id, matchId: volleyball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 6, userId: ana.id, matchId: volleyball.id, status: 'waitlist', registeredAt: new Date().toISOString() },
    { id: 7, userId: carla.id, matchId: basketball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 8, userId: ana.id, matchId: basketball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 9, userId: diego.id, matchId: football.id, status: 'confirmed', registeredAt: new Date().toISOString() },
    { id: 10, userId: ana.id, matchId: handball.id, status: 'confirmed', registeredAt: new Date().toISOString() },
  ]

  const notifications: Notification[] = [
    {
      id: 1,
      userId: ana.id,
      matchId: futsal.id,
      type: 'withdrawal',
      message: `Paulo Mendes cancelou a inscrição na partida de ${describeMatch('Futsal', futsal.location, futsal.date, futsal.time, futsal.endTime)}.`,
      read: false,
      sentAt: new Date().toISOString(),
    },
    {
      id: 2,
      userId: bruno.id,
      matchId: volleyball.id,
      type: 'withdrawal',
      message: `Paulo Mendes cancelou a inscrição na partida de ${describeMatch('Voleibol', volleyball.location, volleyball.date, volleyball.time, volleyball.endTime)}.`,
      read: true,
      sentAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ]

  return {
    cities,
    sports,
    users: [ana, bruno, admin, carla, diego, elena, fabio],
    matches: [futsal, volleyball, basketball, football, handball],
    registrations,
    notifications,
  }
}
