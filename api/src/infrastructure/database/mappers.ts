import { City } from '../../domain/entities/City'
import { Sport } from '../../domain/entities/Sport'
import { Registration, type RegistrationStatus } from '../../domain/entities/Registration'
import { Notification, type NotificationType } from '../../domain/entities/Notification'
import { Match, type MatchStatus, type PriceType } from '../../domain/entities/Match'
import { User, type UserRole } from '../../domain/entities/User'
import type { cities, matches, notifications, registrations, sports, users } from './schema'

type CityRow = typeof cities.$inferSelect
type SportRow = typeof sports.$inferSelect
type UserRow = typeof users.$inferSelect
type MatchRow = typeof matches.$inferSelect
type RegistrationRow = typeof registrations.$inferSelect
type NotificationRow = typeof notifications.$inferSelect

function numberOrNull(value: string | null): number | null {
  if (value == null) return null
  return Number(value)
}

function shortTime(value: string): string {
  return value.slice(0, 5)
}

export function mapCity(row: CityRow): City {
  return new City(row.id, row.name, row.state)
}

export function mapSport(row: SportRow): Sport {
  return new Sport(row.id, row.name)
}

export function mapUser(row: UserRow): User {
  return new User(
    row.id,
    row.name,
    row.phone,
    row.email,
    row.passwordHash,
    row.role as UserRole,
    row.cityId,
    row.registeredAt,
  )
}

export function mapMatch(row: MatchRow): Match {
  return new Match(
    row.id,
    row.organizerId,
    row.sportId,
    row.location,
    row.date,
    shortTime(row.time),
    shortTime(row.endTime),
    row.minPlayers,
    row.maxPlayers,
    row.priceType as PriceType,
    numberOrNull(row.totalPrice),
    numberOrNull(row.pricePerPerson),
    row.inviteLink,
    row.status as MatchStatus,
    row.createdAt,
  )
}

export function mapRegistration(row: RegistrationRow): Registration {
  return new Registration(
    row.id,
    row.userId,
    row.matchId,
    row.status as RegistrationStatus,
    row.registeredAt,
    row.cancelledAt,
  )
}

export function mapNotification(row: NotificationRow): Notification {
  return new Notification(
    row.id,
    row.userId,
    row.matchId,
    row.type as NotificationType,
    row.message,
    row.read,
    row.sentAt,
  )
}
