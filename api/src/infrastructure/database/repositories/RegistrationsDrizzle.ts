import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm'
import { Registration, type RegistrationStatus } from '../../../domain/entities/Registration'
import type { RegistrationRepository } from '../../../domain/repositories/Repositories'
import { db } from '../client'
import { mapRegistration } from '../mappers'
import { registrations } from '../schema'

export class RegistrationsDrizzle implements RegistrationRepository {
  async create(data: { userId: number; matchId: number; status: RegistrationStatus }): Promise<Registration> {
    const [row] = await db.insert(registrations).values(data).returning()
    return mapRegistration(row)
  }

  async findActive(userId: number, matchId: number): Promise<Registration | null> {
    const [row] = await db
      .select()
      .from(registrations)
      .where(
        and(eq(registrations.userId, userId), eq(registrations.matchId, matchId), ne(registrations.status, 'cancelled')),
      )
    return row ? mapRegistration(row) : null
  }

  async listActiveByMatch(matchId: number): Promise<Registration[]> {
    const rows = await db
      .select()
      .from(registrations)
      .where(and(eq(registrations.matchId, matchId), ne(registrations.status, 'cancelled')))
      .orderBy(sql`case when ${registrations.status} = 'confirmed' then 0 else 1 end`, asc(registrations.registeredAt))
    return rows.map(mapRegistration)
  }

  async listActiveByUser(userId: number): Promise<Registration[]> {
    const rows = await db
      .select()
      .from(registrations)
      .where(and(eq(registrations.userId, userId), ne(registrations.status, 'cancelled')))
    return rows.map(mapRegistration)
  }

  async listWaitlist(matchId: number): Promise<Registration[]> {
    const rows = await db
      .select()
      .from(registrations)
      .where(and(eq(registrations.matchId, matchId), eq(registrations.status, 'waitlist')))
      .orderBy(asc(registrations.registeredAt), asc(registrations.id))
    return rows.map(mapRegistration)
  }

  async countConfirmed(matchId: number): Promise<number> {
    const counts = await this.countConfirmedByMatchIds([matchId])
    return counts.get(matchId) ?? 0
  }

  async countConfirmedByMatchIds(ids: number[]): Promise<Map<number, number>> {
    const counts = new Map<number, number>()
    if (ids.length === 0) return counts
    const rows = await db
      .select({ matchId: registrations.matchId, total: sql<number>`count(*)::int` })
      .from(registrations)
      .where(and(inArray(registrations.matchId, ids), eq(registrations.status, 'confirmed')))
      .groupBy(registrations.matchId)
    for (const row of rows) counts.set(row.matchId, Number(row.total))
    return counts
  }

  async save(registration: Registration): Promise<void> {
    await db
      .update(registrations)
      .set({ status: registration.status, cancelledAt: registration.cancelledAt })
      .where(eq(registrations.id, registration.id))
  }
}
