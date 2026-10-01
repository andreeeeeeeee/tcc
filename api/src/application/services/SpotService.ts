import type { Registration } from '../../domain/entities/Registration'
import type { Match } from '../../domain/entities/Match'
import { NotFound } from '../../domain/errors/Errors'
import type {
  MatchRepository,
  NotificationRepository,
  RegistrationRepository,
  SportRepository,
} from '../../domain/repositories/Repositories'
import { describeMatch } from './mappers'

export class SpotService {
  constructor(
    private readonly registrations: RegistrationRepository,
    private readonly notifications: NotificationRepository,
    private readonly sports: SportRepository,
    private readonly matches: MatchRepository,
  ) { }

  async afterWithdrawal(match: Match, registration: Registration, leaverName: string): Promise<void> {
    const wasConfirmed = registration.status === 'confirmed'
    registration.cancel(new Date())
    await this.registrations.save(registration)

    if (!wasConfirmed) return

    const label = await this.label(match)
    await this.notifications.create({
      userId: match.organizerId,
      matchId: match.id,
      type: 'withdrawal',
      message: `${leaverName} cancelou a inscrição na partida de ${label}.`,
    })
    await this.promoteWaitlist(match, label)
  }

  async cancelMatch(match: Match, cancellerId: number): Promise<void> {
    const label = await this.label(match)
    const active = await this.registrations.listActiveByMatch(match.id)
    const skipOrganizer = cancellerId === match.organizerId

    for (const registration of active) {
      if (skipOrganizer && registration.userId === match.organizerId) continue
      await this.notifications.create({
        userId: registration.userId,
        matchId: match.id,
        type: 'match_cancelled',
        message: `A partida de ${label} foi cancelada.`,
      })
    }

    if (!skipOrganizer) {
      const organizerJoined = active.some((registration) => registration.userId === match.organizerId)
      if (!organizerJoined) {
        await this.notifications.create({
          userId: match.organizerId,
          matchId: match.id,
          type: 'match_cancelled',
          message: `A partida de ${label} foi cancelada.`,
        })
      }
    }

    await this.matches.save(match.withStatus('cancelled'))
  }

  private async promoteWaitlist(match: Match, label: string): Promise<void> {
    const queue = await this.registrations.listWaitlist(match.id)
    const next = queue[0]
    if (!next) return

    next.confirm()
    await this.registrations.save(next)
    await this.notifications.create({
      userId: next.userId,
      matchId: match.id,
      type: 'spot_available',
      message: `Abriu uma vaga na partida de ${label}. Sua inscrição foi confirmada.`,
    })
  }

  private async label(match: Match): Promise<string> {
    const sport = await this.sports.findById(match.sportId)
    if (!sport) throw new NotFound('Esporte não encontrado.')
    return describeMatch(sport.name, match.location, match.date, match.time, match.endTime)
  }
}
