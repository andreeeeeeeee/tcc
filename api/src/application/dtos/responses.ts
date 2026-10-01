import type { RegistrationStatus } from '../../domain/entities/Registration'
import type { NotificationType } from '../../domain/entities/Notification'
import type { MatchStatus, PriceType } from '../../domain/entities/Match'
import type { UserRole } from '../../domain/entities/User'

export interface CityResponse {
  id: number
  name: string
  state: string
}

export interface SportResponse {
  id: number
  name: string
}

export interface PublicUser {
  id: number
  name: string
  phone: string
  email: string
  role: UserRole
  city: CityResponse
}

export interface SessionResponse {
  token: string
  user: PublicUser
}

export interface MatchSummary {
  id: number
  sportId: number
  sportName: string
  organizerId: number
  organizerName: string
  location: string
  date: string
  time: string
  endTime: string
  minPlayers: number
  maxPlayers: number
  confirmedCount: number
  priceType: PriceType
  totalPrice: number | null
  pricePerPerson: number | null
  minPrice: number | null
  maxPrice: number | null
  inviteLink: string | null
  status: MatchStatus
}

export interface ParticipantResponse {
  userId: number
  name: string
  status: RegistrationStatus
}

export interface MatchDetail extends MatchSummary {
  participants: ParticipantResponse[]
  myRegistration: RegistrationStatus | null
}

export type CalendarRole = 'organizer' | 'confirmed' | 'waitlist'

export interface CalendarItem extends MatchSummary {
  roles: CalendarRole[]
}

export interface NotificationResponse {
  id: number
  userId: number
  matchId: number | null
  type: NotificationType
  message: string
  read: boolean
  sentAt: string
}
