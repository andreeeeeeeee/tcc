import type { City } from '../entities/City'
import type { Sport } from '../entities/Sport'
import type { Registration, RegistrationStatus } from '../entities/Registration'
import type { Notification, NotificationType } from '../entities/Notification'
import type { Match, NewMatchData } from '../entities/Match'
import type { User, UserRole } from '../entities/User'

export interface MatchFilter {
  sportId?: number
  location?: string
  startDate?: string
  endDate?: string
  startTime?: string
  endTime?: string
  price?: number
}

export interface UserRepository {
  create(data: {
    name: string
    phone: string
    email: string
    passwordHash: string
    role: UserRole
    cityId: number
  }): Promise<User>
  findById(id: number): Promise<User | null>
  findByEmail(email: string): Promise<User | null>
  list(): Promise<User[]>
  listByIds(ids: number[]): Promise<User[]>
  delete(id: number): Promise<void>
}

export interface CityRepository {
  list(): Promise<City[]>
  findById(id: number): Promise<City | null>
}

export interface SportRepository {
  list(): Promise<Sport[]>
  findById(id: number): Promise<Sport | null>
}

export interface MatchRepository {
  create(data: NewMatchData): Promise<Match>
  createAll(items: NewMatchData[], joiningUserId: number | null): Promise<Match[]>
  findById(id: number): Promise<Match | null>
  save(match: Match): Promise<void>
  search(filter: MatchFilter): Promise<Match[]>
  listByOrganizer(organizerId: number): Promise<Match[]>
  listForCalendar(userId: number): Promise<Match[]>
}

export interface RegistrationRepository {
  create(data: { userId: number; matchId: number; status: RegistrationStatus }): Promise<Registration>
  findActive(userId: number, matchId: number): Promise<Registration | null>
  listActiveByMatch(matchId: number): Promise<Registration[]>
  listActiveByUser(userId: number): Promise<Registration[]>
  listWaitlist(matchId: number): Promise<Registration[]>
  countConfirmed(matchId: number): Promise<number>
  countConfirmedByMatchIds(ids: number[]): Promise<Map<number, number>>
  save(registration: Registration): Promise<void>
}

export interface NotificationRepository {
  create(data: {
    userId: number
    matchId: number
    type: NotificationType
    message: string
  }): Promise<Notification>
  listByUser(userId: number): Promise<Notification[]>
  findById(id: number): Promise<Notification | null>
  save(notification: Notification): Promise<void>
}
