export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount)
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date(`${iso}T00:00:00`))
}

export function formatTime(time: string): string {
  return time.slice(0, 5)
}

export function formatTimeRange(time: string, endTime: string): string {
  return `${formatTime(time)}–${formatTime(endTime)}`
}

export function describeMatch(sportName: string, location: string, date: string, time: string, endTime: string): string {
  return `${sportName} em ${location} (${formatDate(date)} das ${formatTime(time)} às ${formatTime(endTime)})`
}

export function priceText(match: {
  priceType: 'fixed' | 'variable' | 'free'
  pricePerPerson: number | null
  minPrice: number | null
  maxPrice: number | null
}): string {
  if (match.priceType === 'free') {
    return 'Gratuito'
  }
  if (match.priceType === 'fixed' && match.pricePerPerson != null) {
    return `${formatMoney(match.pricePerPerson)} por pessoa`
  }
  if (match.minPrice != null && match.maxPrice != null) {
    return `${formatMoney(match.minPrice)} a ${formatMoney(match.maxPrice)} por pessoa`
  }
  return ''
}

export function todayIso(): string {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function dateFromNow(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
