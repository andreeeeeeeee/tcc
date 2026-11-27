import { normalizeInviteLink } from './inviteLink'
import type { PriceType } from './types'

export class RuleError extends Error { }

const MAX_MONEY_CENTS = 9_999_999_999
const MAX_PG_INTEGER = 2_147_483_647
const MONEY_LIMIT_MESSAGE = 'O valor da partida está fora do limite aceito.'
const PLAYER_LIMIT_MESSAGE = 'A quantidade de participantes está fora do limite aceito.'

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

function boundedMoney(amount: number): number {
  const rounded = roundMoney(amount)
  const cents = Math.round((rounded + Number.EPSILON) * 100)
  if (!Number.isFinite(cents) || cents > MAX_MONEY_CENTS) {
    throw new RuleError(MONEY_LIMIT_MESSAGE)
  }
  return rounded
}

export class PriceCalculation {
  static range(match: {
    priceType: PriceType
    totalPrice: number | null
    pricePerPerson: number | null
    minPlayers: number
    maxPlayers: number
  }) {
    if (match.priceType === 'fixed') {
      return { pricePerPerson: match.pricePerPerson, minPrice: null, maxPrice: null }
    }
    return {
      pricePerPerson: null,
      minPrice: roundMoney((match.totalPrice ?? 0) / match.maxPlayers),
      maxPrice: roundMoney((match.totalPrice ?? 0) / match.minPlayers),
    }
  }

  static forFilter(match: {
    priceType: PriceType
    totalPrice: number | null
    pricePerPerson: number | null
    maxPlayers: number
  }): number {
    if (match.priceType === 'fixed') return match.pricePerPerson ?? 0
    return roundMoney((match.totalPrice ?? 0) / match.maxPlayers)
  }
}

export class MatchRules {
  static validate(data: {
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
  }) {
    const location = data.location.trim()
    if (location.length < 3) throw new RuleError('Informe o local da partida.')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new RuleError('Data inválida.')
    if (!/^\d{2}:\d{2}$/.test(data.time) || !/^\d{2}:\d{2}$/.test(data.endTime)) throw new RuleError('Horário inválido.')
    if (data.endTime <= data.time) throw new RuleError('O horário de término deve ser depois do início.')

    const day = new Date(`${data.date}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (Number.isNaN(day.getTime()) || day < today) {
      throw new RuleError('A data da partida não pode ser no passado.')
    }
    if (!Number.isInteger(data.minPlayers) || !Number.isInteger(data.maxPlayers)) {
      throw new RuleError('As quantidades de participantes devem ser números inteiros.')
    }
    if (data.minPlayers > MAX_PG_INTEGER || data.maxPlayers > MAX_PG_INTEGER) {
      throw new RuleError(PLAYER_LIMIT_MESSAGE)
    }
    if (data.minPlayers < 1 || data.maxPlayers < data.minPlayers) {
      throw new RuleError('A quantidade máxima deve ser maior ou igual à mínima, com pelo menos 1 participante.')
    }

    let link: string | null
    try {
      link = normalizeInviteLink(data.inviteLink)
    } catch (error) {
      throw new RuleError(error instanceof Error ? error.message : 'O link de convite deve ser um convite de grupo do WhatsApp ou do Telegram.')
    }

    if (data.priceType === 'fixed') {
      if (data.pricePerPerson == null || data.pricePerPerson < 0) {
        throw new RuleError('Informe quanto cada pessoa paga.')
      }
      return { ...data, location, inviteLink: link, pricePerPerson: boundedMoney(data.pricePerPerson), totalPrice: null }
    }

    if (data.priceType === 'variable') {
      if (data.totalPrice == null || data.totalPrice < 0) {
        throw new RuleError('Informe o valor total do agendamento.')
      }
      return { ...data, location, inviteLink: link, totalPrice: boundedMoney(data.totalPrice), pricePerPerson: null }
    }
    return { ...data, location, inviteLink: link, totalPrice: null, pricePerPerson: null }
  }
}

export class SignUpRules {
  static validate(data: { name: string; phone: string; email: string; password: string }) {
    const name = data.name.trim()
    const email = data.email.trim().toLowerCase()
    const phone = data.phone.replace(/\D/g, '')
    if (name.length < 3) throw new RuleError('Informe o nome completo.')
    if (phone.length < 10 || phone.length > 11) throw new RuleError('Informe um celular válido.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RuleError('E-mail inválido.')
    if (data.password.length < 6) throw new RuleError('A senha deve ter pelo menos 6 caracteres.')
    return { name, email, phone, password: data.password }
  }
}
