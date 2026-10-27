export type UserRole = 'user' | 'admin'
export type MatchStatus = 'open' | 'cancelled'
export type RegistrationStatus = 'confirmed' | 'waitlist' | 'cancelled'
export type PriceType = 'fixed' | 'variable' | 'free'
export type NotificationType = 'match_cancelled' | 'withdrawal' | 'spot_available'
export type CalendarRole = 'organizer' | 'confirmed' | 'waitlist'

export interface City {
  id: number
  name: string
  state: string
}

export interface Sport {
  id: number
  name: string
}

export interface PublicUser {
  id: number
  name: string
  phone: string
  email: string
  role: UserRole
  city: City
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

export interface Participant {
  userId: number
  name: string
  status: RegistrationStatus
}

export interface MatchDetail extends MatchSummary {
  participants: Participant[]
  myRegistration: RegistrationStatus | null
}

export interface CalendarItem extends MatchSummary {
  roles: CalendarRole[]
}

export interface Notification {
  id: number
  userId: number
  matchId: number | null
  type: NotificationType
  message: string
  read: boolean
  sentAt: string
}

export interface MatchFilter {
  sportId?: number
  location?: string
  startDate?: string
  endDate?: string
  startTime?: string
  endTime?: string
  price?: number
}

export interface NewRecurringMatch extends NewMatch {
  until: string
  interval: 'daily' | 'weekly' | 'biweekly' | 'monthly'
}

export interface NewMatch {
  sportId: number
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
  joining: boolean
}

export interface NewUser {
  name: string
  phone: string
  email: string
  password: string
  cityId: number
}
