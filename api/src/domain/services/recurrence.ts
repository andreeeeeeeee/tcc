import { BusinessRuleError } from '../errors/Errors'

export type RecurrenceInterval = 'daily' | 'weekly' | 'biweekly' | 'monthly'

const MAX_OCCURRENCES = 60

function parts(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) throw new BusinessRuleError('Data inválida.')
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

function iso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function addDays(value: string, days: number): string {
  const { year, month, day } = parts(value)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return iso(date.getFullYear(), date.getMonth() + 1, date.getDate())
}

function addMonth(value: string, anchorDay: number): string {
  const { year, month } = parts(value)
  const nextMonthIndex = month
  const nextYear = year + Math.floor(nextMonthIndex / 12)
  const nextMonth = (nextMonthIndex % 12) + 1
  const day = Math.min(anchorDay, daysInMonth(nextYear, nextMonth))
  return iso(nextYear, nextMonth, day)
}

export function recurrenceDates(start: string, until: string, interval: RecurrenceInterval): string[] {
  parts(start)
  parts(until)
  if (until < start) {
    throw new BusinessRuleError('A data de fim deve ser igual ou posterior à data da partida.')
  }

  const dates = [start]
  const anchorDay = parts(start).day
  const step = interval === 'daily' ? 1 : interval === 'weekly' ? 7 : 14
  let cursor = start

  while (true) {
    const next = interval === 'monthly' ? addMonth(cursor, anchorDay) : addDays(cursor, step)
    if (next > until) return dates
    if (dates.length === MAX_OCCURRENCES) {
      throw new BusinessRuleError('A recorrência gera partidas demais. Escolha um fim mais próximo.')
    }
    dates.push(next)
    cursor = next
  }
}
