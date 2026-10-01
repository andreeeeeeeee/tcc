import { PriceCalculation, MatchRules, RuleError, SignUpRules } from '../../domain/rules'
import { describeMatch } from '../../domain/format'
import type {
  CalendarItem,
  MatchDetail,
  MatchFilter,
  MatchSummary,
  NewMatch,
  NewUser,
  Notification,
  NotificationType,
  PublicUser,
  RegistrationStatus,
} from '../../domain/types'
import type { NotificationListener } from '../notifications/NotificationListener'
import type { InternalMatch, InternalRegistration, InternalUser, SeedData } from './seed'

export class InMemoryStore {
  cities
  sports
  private users: InternalUser[]
  private matches: InternalMatch[]
  private registrations: InternalRegistration[]
  private notifications: Notification[]

  constructor(
    data: SeedData,
    private readonly listener: NotificationListener,
  ) {
    this.cities = data.cities
    this.sports = data.sports
    this.users = data.users
    this.matches = data.matches
    this.registrations = data.registrations
    this.notifications = data.notifications
  }

  search(filter: MatchFilter): MatchSummary[] {
    return this.matches
      .filter((match) => match.status === 'open')
      .filter((match) => (filter.sportId ? match.sportId === filter.sportId : true))
      .filter((match) => (filter.location ? match.location.toLowerCase().includes(filter.location.trim().toLowerCase()) : true))
      .filter((match) => (filter.date ? match.date === filter.date : true))
      .filter((match) => (filter.time ? match.time >= filter.time : true))
      .filter((match) => (filter.price == null ? true : PriceCalculation.forFilter(match) <= filter.price))
      .sort((left, right) => `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`))
      .map((match) => this.summary(match))
  }

  get(id: number, userId?: number): MatchDetail {
    const match = this.requireMatch(id)
    const active = this.activeByMatch(id)
    const mine = userId == null ? undefined : active.find((registration) => registration.userId === userId)
    return {
      ...this.summary(match),
      participants: active.map((registration) => ({
        userId: registration.userId,
        name: this.requireUser(registration.userId).name,
        status: registration.status,
      })),
      myRegistration: mine?.status ?? null,
    }
  }

  create(organizerId: number, data: NewMatch): MatchDetail {
    this.requireUser(organizerId)
    if (!this.sports.some((sport) => sport.id === data.sportId)) {
      throw new RuleError('Esporte não encontrado.')
    }
    const valid = MatchRules.validate(data)
    const match: InternalMatch = {
      id: this.nextId(this.matches.map((item) => item.id)),
      organizerId,
      sportId: data.sportId,
      location: valid.location,
      date: valid.date,
      time: valid.time,
      endTime: valid.endTime,
      minPlayers: valid.minPlayers,
      maxPlayers: valid.maxPlayers,
      priceType: valid.priceType,
      totalPrice: valid.totalPrice,
      pricePerPerson: valid.pricePerPerson,
      inviteLink: valid.inviteLink,
      status: 'open',
    }
    this.matches.push(match)
    if (data.joining) this.addRegistration(organizerId, match.id, 'confirmed')
    return this.get(match.id, organizerId)
  }

  cancelMatch(requesterId: number, matchId: number): MatchDetail {
    const match = this.requireMatch(matchId)
    const requester = this.requireUser(requesterId)
    const allowed = match.organizerId === requesterId || requester.role === 'admin'
    if (!allowed) throw new RuleError('Sem permissão para esta ação.')
    if (match.status !== 'open') throw new RuleError('Esta partida já foi cancelada.')
    this.cancelMatchInternal(match, requesterId)
    return this.get(matchId, requesterId)
  }

  join(userId: number, matchId: number, asWaitlist: boolean): MatchDetail {
    const match = this.requireMatch(matchId)
    this.requireUser(userId)
    if (match.status !== 'open') throw new RuleError('Esta partida foi cancelada.')
    if (this.active(userId, matchId)) throw new RuleError('Você já está nesta partida.')

    const confirmedCount = this.countConfirmed(matchId)
    if (confirmedCount >= match.maxPlayers) {
      if (!asWaitlist) throw new RuleError('A partida está lotada. Você pode entrar na suplência.')
      this.addRegistration(userId, matchId, 'waitlist')
      return this.get(matchId, userId)
    }

    this.addRegistration(userId, matchId, 'confirmed')
    return this.get(matchId, userId)
  }

  cancelRegistration(userId: number, matchId: number): MatchDetail {
    const match = this.requireMatch(matchId)
    const user = this.requireUser(userId)
    if (match.status !== 'open') throw new RuleError('Esta partida foi cancelada.')
    const registration = this.active(userId, matchId)
    if (!registration) throw new RuleError('Você não está inscrito nesta partida.')
    this.afterWithdrawal(match, registration, user.name)
    return this.get(matchId, userId)
  }

  calendar(userId: number): CalendarItem[] {
    this.requireUser(userId)
    return this.matches
      .filter((match) => {
        const organizes = match.organizerId === userId
        const joined = this.registrations.some(
          (registration) => registration.matchId === match.id && registration.userId === userId && registration.status !== 'cancelled',
        )
        return organizes || joined
      })
      .sort((left, right) => `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`))
      .map((match) => {
        const roles: CalendarItem['roles'] = []
        if (match.organizerId === userId) roles.push('organizer')
        const status = this.active(userId, match.id)?.status
        if (status === 'confirmed') roles.push('confirmed')
        if (status === 'waitlist') roles.push('waitlist')
        return { ...this.summary(match), roles }
      })
  }

  listNotifications(userId: number): Notification[] {
    return this.notifications
      .filter((notification) => notification.userId === userId)
      .sort((left, right) => right.sentAt.localeCompare(left.sentAt))
      .map((notification) => ({ ...notification }))
  }

  markAsRead(userId: number, notificationId: number): Notification {
    const notification = this.notifications.find((item) => item.id === notificationId && item.userId === userId)
    if (!notification) throw new RuleError('Notificação não encontrada.')
    notification.read = true
    return { ...notification }
  }

  authenticate(email: string, password: string): PublicUser {
    const user = this.users.find((item) => item.email === email.trim().toLowerCase())
    if (!user || user.password !== password) throw new RuleError('E-mail ou senha inválidos.')
    return this.toPublic(user)
  }

  register(data: NewUser): PublicUser {
    const valid = SignUpRules.validate(data)
    if (!this.cities.some((city) => city.id === data.cityId)) throw new RuleError('Cidade não encontrada.')
    if (this.users.some((user) => user.email === valid.email)) throw new RuleError('E-mail já cadastrado.')
    const city = this.cities.find((item) => item.id === data.cityId)!
    const user: InternalUser = {
      id: this.nextId(this.users.map((item) => item.id)),
      name: valid.name,
      phone: valid.phone,
      email: valid.email,
      password: valid.password,
      role: 'user',
      city,
    }
    this.users.push(user)
    return this.toPublic(user)
  }

  listUsers(): PublicUser[] {
    return [...this.users]
      .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'))
      .map((user) => this.toPublic(user))
  }

  delete(requesterId: number, targetId: number): void {
    const requester = this.requireUser(requesterId)
    if (requesterId !== targetId && requester.role !== 'admin') {
      throw new RuleError('Sem permissão para esta ação.')
    }
    const target = this.requireUser(targetId)

    for (const match of this.matches.filter((item) => item.organizerId === targetId && item.status === 'open')) {
      this.cancelMatchInternal(match, targetId)
    }

    for (const registration of this.registrations.filter((item) => item.userId === targetId && item.status !== 'cancelled')) {
      const match = this.matches.find((item) => item.id === registration.matchId)
      if (!match || match.status !== 'open' || match.organizerId === targetId) continue
      this.afterWithdrawal(match, registration, target.name)
    }

    const removed = new Set(this.matches.filter((match) => match.organizerId === targetId).map((match) => match.id))
    this.matches = this.matches.filter((match) => match.organizerId !== targetId)
    this.registrations = this.registrations.filter((registration) => registration.userId !== targetId && !removed.has(registration.matchId))
    this.notifications = this.notifications.filter((notification) => notification.userId !== targetId)
    for (const notification of this.notifications) {
      if (notification.matchId != null && removed.has(notification.matchId)) notification.matchId = null
    }
    this.users = this.users.filter((user) => user.id !== targetId)
  }

  private cancelMatchInternal(match: InternalMatch, cancellerId: number) {
    const label = this.label(match)
    const active = this.activeByMatch(match.id)
    const skipOrganizer = cancellerId === match.organizerId
    for (const registration of active) {
      if (skipOrganizer && registration.userId === match.organizerId) continue
      this.createNotification(registration.userId, match.id, 'match_cancelled', `A partida de ${label} foi cancelada.`)
    }
    if (!skipOrganizer && !active.some((registration) => registration.userId === match.organizerId)) {
      this.createNotification(match.organizerId, match.id, 'match_cancelled', `A partida de ${label} foi cancelada.`)
    }
    match.status = 'cancelled'
  }

  private afterWithdrawal(match: InternalMatch, registration: InternalRegistration, leaverName: string) {
    const wasConfirmed = registration.status === 'confirmed'
    registration.status = 'cancelled'
    if (!wasConfirmed) return
    const label = this.label(match)
    this.createNotification(
      match.organizerId,
      match.id,
      'withdrawal',
      `${leaverName} cancelou a inscrição na partida de ${label}.`,
    )
    const waitlisted = this.registrations
      .filter((item) => item.matchId === match.id && item.status === 'waitlist')
      .sort((left, right) => left.registeredAt.localeCompare(right.registeredAt) || left.id - right.id)[0]
    if (!waitlisted) return
    waitlisted.status = 'confirmed'
    this.createNotification(
      waitlisted.userId,
      match.id,
      'spot_available',
      `Abriu uma vaga na partida de ${label}. Sua inscrição foi confirmada.`,
    )
  }

  private createNotification(userId: number, matchId: number, type: NotificationType, message: string) {
    const notification: Notification = {
      id: this.nextId(this.notifications.map((item) => item.id)),
      userId,
      matchId,
      type,
      message,
      read: false,
      sentAt: new Date().toISOString(),
    }
    this.notifications.push(notification)
    this.listener.receive(notification)
  }

  private addRegistration(userId: number, matchId: number, status: RegistrationStatus) {
    this.registrations.push({
      id: this.nextId(this.registrations.map((item) => item.id)),
      userId,
      matchId,
      status,
      registeredAt: new Date().toISOString(),
    })
  }

  private summary(match: InternalMatch): MatchSummary {
    const range = PriceCalculation.range(match)
    return {
      id: match.id,
      sportId: match.sportId,
      sportName: this.sports.find((sport) => sport.id === match.sportId)?.name ?? 'Esporte',
      organizerId: match.organizerId,
      organizerName: this.users.find((user) => user.id === match.organizerId)?.name ?? 'Organizador',
      location: match.location,
      date: match.date,
      time: match.time,
      endTime: match.endTime,
      minPlayers: match.minPlayers,
      maxPlayers: match.maxPlayers,
      confirmedCount: this.countConfirmed(match.id),
      priceType: match.priceType,
      totalPrice: match.totalPrice,
      pricePerPerson: range.pricePerPerson,
      minPrice: range.minPrice,
      maxPrice: range.maxPrice,
      inviteLink: match.inviteLink,
      status: match.status,
    }
  }

  private label(match: InternalMatch): string {
    const sportName = this.sports.find((item) => item.id === match.sportId)?.name ?? 'Esporte'
    return describeMatch(sportName, match.location, match.date, match.time, match.endTime)
  }

  private activeByMatch(matchId: number): InternalRegistration[] {
    return this.registrations
      .filter((registration) => registration.matchId === matchId && registration.status !== 'cancelled')
      .sort((left, right) => {
        if (left.status !== right.status) return left.status === 'confirmed' ? -1 : 1
        return left.registeredAt.localeCompare(right.registeredAt)
      })
  }

  private active(userId: number, matchId: number): InternalRegistration | undefined {
    return this.registrations.find(
      (registration) => registration.userId === userId && registration.matchId === matchId && registration.status !== 'cancelled',
    )
  }

  private countConfirmed(matchId: number): number {
    return this.registrations.filter((registration) => registration.matchId === matchId && registration.status === 'confirmed').length
  }

  private requireMatch(id: number): InternalMatch {
    const match = this.matches.find((item) => item.id === id)
    if (!match) throw new RuleError('Partida não encontrada.')
    return match
  }

  private requireUser(id: number): InternalUser {
    const user = this.users.find((item) => item.id === id)
    if (!user) throw new RuleError('Usuário não encontrado.')
    return user
  }

  private toPublic(user: InternalUser): PublicUser {
    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      city: user.city,
    }
  }

  private nextId(ids: number[]): number {
    return ids.reduce((highest, id) => Math.max(highest, id), 0) + 1
  }
}
