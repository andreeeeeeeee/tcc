import { City } from '../../domain/entities/City'
import { User } from '../../domain/entities/User'
import type { UserRole } from '../../domain/entities/User'
import { BusinessRuleError, EmailAlreadyRegistered, ForbiddenError, InvalidCredentials, NotFound } from '../../domain/errors/Errors'
import type { CityRepository, MatchRepository, RegistrationRepository, UserRepository } from '../../domain/repositories/Repositories'
import type { PublicUser, SessionResponse } from '../dtos/responses'
import { toPublicUser } from '../services/mappers'
import type { PasswordHasher, TokenProvider } from '../ports/security'
import type { SpotService } from '../services/SpotService'

export interface SignUpData {
  name: string
  phone: string
  email: string
  password: string
  cityId: number
}

export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly cities: CityRepository,
    private readonly passwords: PasswordHasher,
    private readonly tokens: TokenProvider,
  ) { }

  async execute(data: SignUpData): Promise<SessionResponse> {
    const name = data.name.trim()
    const email = data.email.trim().toLowerCase()
    const phone = data.phone.replace(/\D/g, '')
    if (name.length < 3) throw new BusinessRuleError('Informe o nome completo.')
    if (phone.length < 10 || phone.length > 11) throw new BusinessRuleError('Informe um celular válido.')
    if (data.password.length < 6) throw new BusinessRuleError('A senha deve ter pelo menos 6 caracteres.')

    const city = await this.cities.findById(data.cityId)
    if (!city) throw new NotFound('Cidade não encontrada.')

    const existing = await this.users.findByEmail(email)
    if (existing) throw new EmailAlreadyRegistered()

    const user = await this.users.create({
      name,
      phone,
      email,
      passwordHash: await this.passwords.hash(data.password),
      role: 'user',
      cityId: city.id,
    })

    return this.session(user, city)
  }

  private session(user: User, city: City): SessionResponse {
    return {
      token: this.tokens.issue(user),
      user: toPublicUser(user, city),
    }
  }
}

export class AuthenticateUser {
  constructor(
    private readonly users: UserRepository,
    private readonly cities: CityRepository,
    private readonly passwords: PasswordHasher,
    private readonly tokens: TokenProvider,
  ) { }

  async execute(email: string, password: string): Promise<SessionResponse> {
    const user = await this.users.findByEmail(email.trim().toLowerCase())
    if (!user) throw new InvalidCredentials()
    const matches = await this.passwords.compare(password, user.passwordHash)
    if (!matches) throw new InvalidCredentials()
    const city = await this.requireCity(user.cityId)
    return {
      token: this.tokens.issue(user),
      user: toPublicUser(user, city),
    }
  }

  private async requireCity(id: number): Promise<City> {
    const city = await this.cities.findById(id)
    if (!city) throw new NotFound('Cidade não encontrada.')
    return city
  }
}

export class GetProfile {
  constructor(
    private readonly users: UserRepository,
    private readonly cities: CityRepository,
  ) { }

  async execute(userId: number): Promise<PublicUser> {
    const user = await this.users.findById(userId)
    if (!user) throw new NotFound('Usuário não encontrado.')
    const city = await this.cities.findById(user.cityId)
    if (!city) throw new NotFound('Cidade não encontrada.')
    return toPublicUser(user, city)
  }
}

export class ListUsers {
  constructor(
    private readonly users: UserRepository,
    private readonly cities: CityRepository,
  ) { }

  async execute(): Promise<PublicUser[]> {
    const [users, cities] = await Promise.all([this.users.list(), this.cities.list()])
    const byId = new Map(cities.map((city) => [city.id, city]))
    return users.map((user) => {
      const city = byId.get(user.cityId)
      if (!city) throw new NotFound('Cidade não encontrada.')
      return toPublicUser(user, city)
    })
  }
}

export class DeleteAccount {
  constructor(
    private readonly users: UserRepository,
    private readonly matches: MatchRepository,
    private readonly registrations: RegistrationRepository,
    private readonly spots: SpotService,
  ) { }

  async execute(requesterId: number, requesterRole: UserRole, targetId: number): Promise<void> {
    if (requesterId !== targetId && requesterRole !== 'admin') {
      throw new ForbiddenError()
    }

    const target = await this.users.findById(targetId)
    if (!target) throw new NotFound('Usuário não encontrado.')

    const organized = await this.matches.listByOrganizer(targetId)
    for (const match of organized) {
      if (!match.isOpen()) continue
      await this.spots.cancelMatch(match, targetId)
    }

    const mine = await this.registrations.listActiveByUser(targetId)
    for (const registration of mine) {
      const match = await this.matches.findById(registration.matchId)
      if (!match || !match.isOpen() || match.organizerId === targetId) continue
      await this.spots.afterWithdrawal(match, registration, target.name)
    }

    await this.users.delete(targetId)
  }
}
