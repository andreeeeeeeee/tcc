import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  date,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  time,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core'

export const cities = pgTable('city', {
  id: serial('city_id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  state: varchar('state', { length: 2 }).notNull(),
})

export const users = pgTable(
  'users',
  {
    id: serial('user_id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    email: varchar('email', { length: 150 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    role: varchar('role', { length: 20 }).notNull(),
    cityId: integer('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'restrict' }),
    registeredAt: timestamp('registered_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check('users_role', sql`${table.role} in ('user', 'admin')`)],
)

export const sports = pgTable('sport', {
  id: serial('sport_id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull().unique(),
})

export const matches = pgTable(
  'match',
  {
    id: serial('match_id').primaryKey(),
    organizerId: integer('organizer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sportId: integer('sport_id')
      .notNull()
      .references(() => sports.id, { onDelete: 'restrict' }),
    location: varchar('location', { length: 200 }).notNull(),
    date: date('date').notNull(),
    time: time('start_time').notNull(),
    endTime: time('end_time').notNull(),
    minPlayers: integer('min_players').notNull(),
    maxPlayers: integer('max_players').notNull(),
    priceType: varchar('price_type', { length: 20 }).notNull(),
    totalPrice: numeric('total_price', { precision: 10, scale: 2 }),
    pricePerPerson: numeric('price_per_person', { precision: 10, scale: 2 }),
    inviteLink: varchar('invite_link', { length: 500 }),
    status: varchar('status', { length: 20 }).notNull().default('open'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('match_status', sql`${table.status} in ('open', 'cancelled')`),
    check('match_price_type', sql`${table.priceType} in ('fixed', 'variable', 'free')`),
    check('match_player_counts', sql`${table.minPlayers} >= 1 and ${table.maxPlayers} >= ${table.minPlayers}`),
    check('match_times', sql`${table.endTime} > ${table.time}`),
    check(
      'match_price',
      sql`(
        (${table.priceType} = 'fixed' and ${table.pricePerPerson} is not null and ${table.totalPrice} is null)
        or
        (${table.priceType} = 'variable' and ${table.totalPrice} is not null and ${table.pricePerPerson} is null)
        or
        (${table.priceType} = 'free' and ${table.pricePerPerson} is null and ${table.totalPrice} is null)
      )`,
    ),
  ],
)

export const registrations = pgTable(
  'registration',
  {
    id: serial('registration_id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    matchId: integer('match_id')
      .notNull()
      .references(() => matches.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 20 }).notNull(),
    registeredAt: timestamp('registered_at', { withTimezone: true }).notNull().defaultNow(),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
  },
  (table) => [check('registration_status', sql`${table.status} in ('confirmed', 'waitlist', 'cancelled')`)],
)

export const notifications = pgTable(
  'notification',
  {
    id: serial('notification_id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    matchId: integer('match_id').references(() => matches.id, { onDelete: 'set null' }),
    type: varchar('type', { length: 50 }).notNull(),
    message: text('message').notNull(),
    read: boolean('read').notNull().default(false),
    sentAt: timestamp('sent_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'notification_type',
      sql`${table.type} in ('match_cancelled', 'withdrawal', 'spot_available')`,
    ),
  ],
)
