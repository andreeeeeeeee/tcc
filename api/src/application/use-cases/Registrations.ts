import { BusinessRuleError, NotFound } from '../../domain/errors/Errors'
import type { MatchRepository, RegistrationRepository, UserRepository } from '../../domain/repositories/Repositories'
import type { MatchDetail } from '../dtos/responses'
import type { SpotService } from '../services/SpotService'
import type { MatchQuery } from './Matches'

export class JoinMatch {
  constructor(
    private readonly matches: MatchRepository,
    private readonly registrations: RegistrationRepository,
    private readonly users: UserRepository,
    private readonly queries: MatchQuery,
  ) { }

  async execute(matchId: number, userId: number, asWaitlist: boolean): Promise<MatchDetail> {
    const match = await this.matches.findById(matchId)
    if (!match) throw new NotFound('Partida não encontrada.')
    if (!match.isOpen()) throw new BusinessRuleError('Esta partida foi cancelada.')

    const user = await this.users.findById(userId)
    if (!user) throw new NotFound('Usuário não encontrado.')

    const existing = await this.registrations.findActive(userId, matchId)
    if (existing) throw new BusinessRuleError('Você já está nesta partida.')

    const confirmedCount = await this.registrations.countConfirmed(matchId)
    if (match.isFull(confirmedCount)) {
      if (!asWaitlist) {
        throw new BusinessRuleError('A partida está lotada. Você pode entrar na suplência.')
      }
      await this.registrations.create({ userId, matchId, status: 'waitlist' })
      return this.queries.detail(matchId, userId)
    }

    await this.registrations.create({ userId, matchId, status: 'confirmed' })
    return this.queries.detail(matchId, userId)
  }
}

export class CancelRegistration {
  constructor(
    private readonly matches: MatchRepository,
    private readonly registrations: RegistrationRepository,
    private readonly users: UserRepository,
    private readonly spots: SpotService,
    private readonly queries: MatchQuery,
  ) { }

  async execute(matchId: number, userId: number): Promise<MatchDetail> {
    const match = await this.matches.findById(matchId)
    if (!match) throw new NotFound('Partida não encontrada.')
    if (!match.isOpen()) throw new BusinessRuleError('Esta partida foi cancelada.')

    const user = await this.users.findById(userId)
    if (!user) throw new NotFound('Usuário não encontrado.')

    const registration = await this.registrations.findActive(userId, matchId)
    if (!registration) throw new BusinessRuleError('Você não está inscrito nesta partida.')

    await this.spots.afterWithdrawal(match, registration, user.name)
    return this.queries.detail(matchId, userId)
  }
}
