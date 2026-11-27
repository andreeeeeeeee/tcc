import { BusinessRuleError } from '../errors/Errors'
import { normalizeInviteLink } from '../inviteLink'

export type MatchStatus = 'open' | 'cancelled'
export type PriceType = 'fixed' | 'variable' | 'free'
export interface NewMatchData {
  organizerId: number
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
}

export const MAX_MONEY = 99_999_999.99
export const MAX_PG_INTEGER = 2_147_483_647
const MAX_MONEY_CENTS = 9_999_999_999

export const MONEY_LIMIT_MESSAGE = 'O valor da partida está fora do limite aceito.'
export const PLAYER_LIMIT_MESSAGE = 'A quantidade de participantes está fora do limite aceito.'

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

function boundedMoney(amount: number): number {
  const rounded = roundMoney(amount)
  const cents = Math.round((rounded + Number.EPSILON) * 100)
  if (!Number.isFinite(cents) || cents > MAX_MONEY_CENTS) {
    throw new BusinessRuleError(MONEY_LIMIT_MESSAGE)
  }
  return rounded
}

export class Match {
  constructor(
    readonly id: number,
    readonly organizerId: number,
    readonly sportId: number,
    readonly location: string,
    readonly date: string,
    readonly time: string,
    readonly endTime: string,
    readonly minPlayers: number,
    readonly maxPlayers: number,
    readonly priceType: PriceType,
    readonly totalPrice: number | null,
    readonly pricePerPerson: number | null,
    readonly inviteLink: string | null,
    readonly status: MatchStatus,
    readonly createdAt: Date,
  ) { }

  static validate(data: NewMatchData): NewMatchData {
    const location = data.location.trim()
    if (location.length < 3) {
      throw new BusinessRuleError('Informe o local da partida.')
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      throw new BusinessRuleError('Data inválida.')
    }
    if (!/^\d{2}:\d{2}$/.test(data.time) || !/^\d{2}:\d{2}$/.test(data.endTime)) {
      throw new BusinessRuleError('Horário inválido.')
    }
    if (data.endTime <= data.time) {
      throw new BusinessRuleError('O horário de término deve ser depois do início.')
    }

    const day = new Date(`${data.date}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (Number.isNaN(day.getTime()) || day < today) {
      throw new BusinessRuleError('A data da partida não pode ser no passado.')
    }

    if (!Number.isInteger(data.minPlayers) || !Number.isInteger(data.maxPlayers)) {
      throw new BusinessRuleError('As quantidades de participantes devem ser números inteiros.')
    }
    if (data.minPlayers > MAX_PG_INTEGER || data.maxPlayers > MAX_PG_INTEGER) {
      throw new BusinessRuleError(PLAYER_LIMIT_MESSAGE)
    }
    if (data.minPlayers < 1 || data.maxPlayers < data.minPlayers) {
      throw new BusinessRuleError('A quantidade máxima deve ser maior ou igual à mínima, com pelo menos 1 participante.')
    }

    const link = normalizeInviteLink(data.inviteLink)

    if (data.priceType === 'fixed') {
      if (data.pricePerPerson == null || data.pricePerPerson < 0) {
        throw new BusinessRuleError('Informe quanto cada pessoa paga.')
      }
      return {
        ...data,
        location,
        inviteLink: link,
        pricePerPerson: boundedMoney(data.pricePerPerson),
        totalPrice: null,
      }
    }

    if (data.priceType === 'variable') {
      if (data.totalPrice == null || data.totalPrice < 0) {
        throw new BusinessRuleError('Informe o valor total do agendamento.')
      }
      return {
        ...data,
        location,
        inviteLink: link,
        totalPrice: boundedMoney(data.totalPrice),
        pricePerPerson: null,
      }
    }

    return {
      ...data,
      location,
      inviteLink: link,
      totalPrice: null,
      pricePerPerson: null,
    }
  }

  isOpen(): boolean {
    return this.status === 'open'
  }

  isFull(confirmedCount: number): boolean {
    return confirmedCount >= this.maxPlayers
  }

  filterPrice(): number {
    if (this.priceType === 'fixed') {
      return this.pricePerPerson ?? 0
    }
    return roundMoney((this.totalPrice ?? 0) / this.maxPlayers)
  }

  priceRange(): { pricePerPerson: number | null; minPrice: number | null; maxPrice: number | null } {
    if (this.priceType === 'fixed') {
      return { pricePerPerson: this.pricePerPerson, minPrice: null, maxPrice: null }
    }
    return {
      pricePerPerson: null,
      minPrice: roundMoney((this.totalPrice ?? 0) / this.maxPlayers),
      maxPrice: roundMoney((this.totalPrice ?? 0) / this.minPlayers),
    }
  }

  withStatus(status: MatchStatus): Match {
    return new Match(
      this.id,
      this.organizerId,
      this.sportId,
      this.location,
      this.date,
      this.time,
      this.endTime,
      this.minPlayers,
      this.maxPlayers,
      this.priceType,
      this.totalPrice,
      this.pricePerPerson,
      this.inviteLink,
      status,
      this.createdAt,
    )
  }
}
