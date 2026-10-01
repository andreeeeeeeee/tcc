import { NotFound } from '../../domain/errors/Errors'
import type { CityRepository, NotificationRepository, SportRepository } from '../../domain/repositories/Repositories'
import type { CityResponse, NotificationResponse, SportResponse } from '../dtos/responses'

export class ListCities {
  constructor(private readonly cities: CityRepository) { }

  async execute(): Promise<CityResponse[]> {
    const items = await this.cities.list()
    return items.map((city) => ({ id: city.id, name: city.name, state: city.state }))
  }
}

export class ListSports {
  constructor(private readonly sports: SportRepository) { }

  async execute(): Promise<SportResponse[]> {
    const items = await this.sports.list()
    return items.map((sport) => ({ id: sport.id, name: sport.name }))
  }
}

export class ListNotifications {
  constructor(private readonly notifications: NotificationRepository) { }

  async execute(userId: number): Promise<NotificationResponse[]> {
    const items = await this.notifications.listByUser(userId)
    return items.map((notification) => ({
      id: notification.id,
      userId: notification.userId,
      matchId: notification.matchId,
      type: notification.type,
      message: notification.message,
      read: notification.read,
      sentAt: notification.sentAt.toISOString(),
    }))
  }
}

export class MarkNotificationAsRead {
  constructor(private readonly notifications: NotificationRepository) { }

  async execute(notificationId: number, userId: number): Promise<NotificationResponse> {
    const notification = await this.notifications.findById(notificationId)
    if (!notification || notification.userId !== userId) {
      throw new NotFound('Notificação não encontrada.')
    }
    notification.markAsRead()
    await this.notifications.save(notification)
    return {
      id: notification.id,
      userId: notification.userId,
      matchId: notification.matchId,
      type: notification.type,
      message: notification.message,
      read: notification.read,
      sentAt: notification.sentAt.toISOString(),
    }
  }
}
