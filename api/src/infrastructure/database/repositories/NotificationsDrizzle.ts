import { desc, eq } from 'drizzle-orm'
import { Notification, type NotificationType } from '../../../domain/entities/Notification'
import type { NotificationRepository } from '../../../domain/repositories/Repositories'
import { db } from '../client'
import { mapNotification } from '../mappers'
import { notifications } from '../schema'

export class NotificationsDrizzle implements NotificationRepository {
  async create(data: {
    userId: number
    matchId: number
    type: NotificationType
    message: string
  }): Promise<Notification> {
    const [row] = await db.insert(notifications).values(data).returning()
    return mapNotification(row)
  }

  async listByUser(userId: number): Promise<Notification[]> {
    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.sentAt))
    return rows.map(mapNotification)
  }

  async findById(id: number): Promise<Notification | null> {
    const [row] = await db.select().from(notifications).where(eq(notifications.id, id))
    return row ? mapNotification(row) : null
  }

  async save(notification: Notification): Promise<void> {
    await db.update(notifications).set({ read: notification.read }).where(eq(notifications.id, notification.id))
  }
}
