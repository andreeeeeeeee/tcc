import type { City, Notification, NotificationType, RegistrationStatus } from '../../domain/types'

export class NotificationListener {
  private userId: number | null = null

  setUser(id: number | null) {
    this.userId = id
  }

  receive(notification: Notification) {
    if (this.userId == null || notification.userId !== this.userId) return
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const titles: Record<NotificationType, string> = {
      match_cancelled: 'Partida cancelada',
      withdrawal: 'Desistência na partida',
      spot_available: 'Vaga disponível',
    }
    new Notification(titles[notification.type], { body: notification.message })
  }
}

export function registrationLabel(status: RegistrationStatus): string {
  if (status === 'confirmed') return 'Confirmado'
  if (status === 'waitlist') return 'Suplente'
  return 'Cancelada'
}

export function cityLabel(city: City): string {
  return `${city.name}/${city.state}`
}
