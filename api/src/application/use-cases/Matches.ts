import { Match, type NewMatchData } from '../../domain/entities/Match'
import { ForbiddenError, NotFound, BusinessRuleError } from '../../domain/errors/Errors'
import { recurrenceDates, type RecurrenceInterval } from '../../domain/services/recurrence'
import type { MatchFilter, MatchRepository, RegistrationRepository, SportRepository, UserRepository } from '../../domain/repositories/Repositories'
import type { CalendarItem, MatchDetail, MatchSummary } from '../dtos/responses'
import { toMatchSummary } from '../services/mappers'
import type { SpotService } from '../services/SpotService'
import type { RegistrationStatus } from '../../domain/entities/Registration'

export class CreateMatch {
  constructor(
    private readonly matches: MatchRepository,
    private readonly sports: SportRepository,
    private readonly users: UserRepository,
    private readonly registrations: RegistrationRepository,
    private readonly queries: MatchQuery,
  ) { }

  async execute(data: NewMatchData & { joining: boolean }, requesterId: number): Promise<MatchDetail> {
    const sport = await this.sports.findById(data.sportId)
    if (!sport) throw new NotFound('Esporte não encontrado.')
    const organizer = await this.users.findById(requesterId)
    if (!organizer) throw new NotFound('Usuário não encontrado.')

    const valid = Match.validate({ ...data, organizerId: requesterId })
    const match = await this.matches.create(valid)
    if (data.joining) {
      await this.registrations.create({ userId: requesterId, matchId: match.id, status: 'confirmed' })
    }
    return this.queries.detail(match.id, requesterId)
  }
}

export class CreateRecurringMatches {
  constructor(
    private readonly matches: MatchRepository,
    private readonly sports: SportRepository,
    private readonly users: UserRepository,
    private readonly queries: MatchQuery,
  ) { }

  async execute(
    data: NewMatchData & { joining: boolean; until: string; interval: RecurrenceInterval },
    requesterId: number,
  ): Promise<MatchDetail> {
    const sport = await this.sports.findById(data.sportId)
    if (!sport) throw new NotFound('Esporte não encontrado.')
    const organizer = await this.users.findById(requesterId)
    if (!organizer) throw new NotFound('Usuário não encontrado.')

    const dates = recurrenceDates(data.date, data.until, data.interval)
    const payloads = dates.map((date) => Match.validate({ ...data, date, organizerId: requesterId }))
    const created = await this.matches.createAll(payloads, data.joining ? requesterId : null)
    return this.queries.detail(created[0].id, requesterId)
  }
}

export class CancelMatch {
  constructor(
    private readonly matches: MatchRepository,
    private readonly users: UserRepository,
    private readonly spots: SpotService,
    private readonly queries: MatchQuery,
  ) { }

  async execute(matchId: number, requesterId: number): Promise<MatchDetail> {
    const match = await this.matches.findById(matchId)
    if (!match) throw new NotFound('Partida não encontrada.')
    const requester = await this.users.findById(requesterId)
    if (!requester) throw new NotFound('Usuário não encontrado.')
    const canCancel = match.organizerId === requesterId || requester.isAdmin()
    if (!canCancel) throw new ForbiddenError()
    if (!match.isOpen()) throw new BusinessRuleError('Esta partida já foi cancelada.')
    await this.spots.cancelMatch(match, requesterId)
    return this.queries.detail(matchId, requesterId)
  }
}

export class SearchMatches {
  constructor(private readonly queries: MatchQuery) { }

  execute(filter: MatchFilter): Promise<MatchSummary[]> {
    return this.queries.search(filter)
  }
}

export class GetMatch {
  constructor(private readonly queries: MatchQuery) { }

  execute(matchId: number, requesterId?: number): Promise<MatchDetail> {
    return this.queries.detail(matchId, requesterId)
  }
}

export class ListCalendar {
  constructor(private readonly queries: MatchQuery) { }

  execute(userId: number): Promise<CalendarItem[]> {
    return this.queries.calendar(userId)
  }
}

export class MatchQuery {
  constructor(
    private readonly matches: MatchRepository,
    private readonly sports: SportRepository,
    private readonly users: UserRepository,
    private readonly registrations: RegistrationRepository,
  ) { }

  async search(filter: MatchFilter): Promise<MatchSummary[]> {
    const found = await this.matches.search(filter)
    const filtered = found.filter((match) => filter.price == null || match.filterPrice() <= filter.price)
    return this.summaries(filtered)
  }

  async detail(matchId: number, requesterId?: number): Promise<MatchDetail> {
    const match = await this.matches.findById(matchId)
    if (!match) throw new NotFound('Partida não encontrada.')
    const [summary] = await this.summaries([match])
    const active = await this.registrations.listActiveByMatch(match.id)
    const people = await this.users.listByIds(active.map((registration) => registration.userId))
    const names = new Map(people.map((user) => [user.id, user.name]))
    const mine = requesterId == null ? null : active.find((registration) => registration.userId === requesterId)
    return {
      ...summary,
      participants: active.map((registration) => ({
        userId: registration.userId,
        name: names.get(registration.userId) ?? 'Participante',
        status: registration.status,
      })),
      myRegistration: (mine?.status ?? null) as RegistrationStatus | null,
    }
  }

  async calendar(userId: number): Promise<CalendarItem[]> {
    const items = await this.matches.listForCalendar(userId)
    const summaries = await this.summaries(items)
    const registrations = await this.registrations.listActiveByUser(userId)
    const byMatch = new Map(registrations.map((registration) => [registration.matchId, registration.status]))
    return summaries
      .map((summary) => {
        const roles: CalendarItem['roles'] = []
        if (summary.organizerId === userId) roles.push('organizer')
        const status = byMatch.get(summary.id)
        if (status === 'confirmed') roles.push('confirmed')
        if (status === 'waitlist') roles.push('waitlist')
        return { ...summary, roles }
      })
      .sort((left, right) => `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`))
  }

  private async summaries(matches: Match[]): Promise<MatchSummary[]> {
    if (matches.length === 0) return []
    const [sports, organizers, counts] = await Promise.all([
      this.sports.list(),
      this.users.listByIds([...new Set(matches.map((match) => match.organizerId))]),
      this.registrations.countConfirmedByMatchIds(matches.map((match) => match.id)),
    ])
    const sportNames = new Map(sports.map((sport) => [sport.id, sport.name]))
    const organizerNames = new Map(organizers.map((user) => [user.id, user.name]))
    return matches.map((match) =>
      toMatchSummary(
        match,
        sportNames.get(match.sportId) ?? 'Esporte',
        organizerNames.get(match.organizerId) ?? 'Organizador',
        counts.get(match.id) ?? 0,
      ),
    )
  }
}
