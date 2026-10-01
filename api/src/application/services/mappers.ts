import type { City } from '../../domain/entities/City'
import type { Match } from '../../domain/entities/Match'
import type { User } from '../../domain/entities/User'
import type { MatchSummary, PublicUser } from '../dtos/responses'

export function toPublicUser(user: User, city: City): PublicUser {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    city: { id: city.id, name: city.name, state: city.state },
  }
}

export function toMatchSummary(
  match: Match,
  sportName: string,
  organizerName: string,
  confirmedCount: number,
): MatchSummary {
  const range = match.priceRange()
  return {
    id: match.id,
    sportId: match.sportId,
    sportName,
    organizerId: match.organizerId,
    organizerName,
    location: match.location,
    date: match.date,
    time: match.time.slice(0, 5),
    endTime: match.endTime.slice(0, 5),
    minPlayers: match.minPlayers,
    maxPlayers: match.maxPlayers,
    confirmedCount,
    priceType: match.priceType,
    totalPrice: match.totalPrice,
    pricePerPerson: range.pricePerPerson,
    minPrice: range.minPrice,
    maxPrice: range.maxPrice,
    inviteLink: match.inviteLink,
    status: match.status,
  }
}

export function describeMatch(sportName: string, location: string, date: string, time: string, endTime: string): string {
  const [year, month, day] = date.split('-')
  return `${sportName} em ${location} (${day}/${month}/${year} das ${time.slice(0, 5)} às ${endTime.slice(0, 5)})`
}
