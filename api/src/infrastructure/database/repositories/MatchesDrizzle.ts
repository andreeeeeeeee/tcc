import { and, asc, eq, gte, ilike, isNotNull, lte, ne, or, sql } from 'drizzle-orm'
import { Match, type NewMatchData } from '../../../domain/entities/Match'
import type { MatchFilter, MatchRepository } from '../../../domain/repositories/Repositories'
import { db } from '../client'
import { mapMatch } from '../mappers'
import { matches, registrations } from '../schema'

function currentLocalTimestamp(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

function matchValues(data: NewMatchData) {
  return {
    ...data,
    time: `${data.time}:00`,
    endTime: `${data.endTime}:00`,
    totalPrice: data.totalPrice == null ? null : data.totalPrice.toFixed(2),
    pricePerPerson: data.pricePerPerson == null ? null : data.pricePerPerson.toFixed(2),
    status: 'open' as const,
  }
}

export class MatchesDrizzle implements MatchRepository {
  async create(data: NewMatchData): Promise<Match> {
    const [row] = await db.insert(matches).values(matchValues(data)).returning()
    return mapMatch(row)
  }

  async createAll(items: NewMatchData[], joiningUserId: number | null): Promise<Match[]> {
    return db.transaction(async (tx) => {
      const created: Match[] = []
      for (const data of items) {
        const [row] = await tx.insert(matches).values(matchValues(data)).returning()
        created.push(mapMatch(row))
        if (joiningUserId != null) {
          await tx.insert(registrations).values({
            userId: joiningUserId,
            matchId: row.id,
            status: 'confirmed',
          })
        }
      }
      return created
    })
  }

  async findById(id: number): Promise<Match | null> {
    const [row] = await db.select().from(matches).where(eq(matches.id, id))
    return row ? mapMatch(row) : null
  }

  async save(match: Match): Promise<void> {
    await db.update(matches).set({ status: match.status }).where(eq(matches.id, match.id))
  }

  async search(filter: MatchFilter): Promise<Match[]> {
    const conditions = [
      eq(matches.status, 'open'),
      sql`(${matches.date} + ${matches.endTime}) >= ${currentLocalTimestamp()}::timestamp`,
    ]
    if (filter.sportId) conditions.push(eq(matches.sportId, filter.sportId))
    if (filter.location) conditions.push(ilike(matches.location, `%${filter.location}%`))
    if (filter.startDate) conditions.push(gte(matches.date, filter.startDate))
    if (filter.endDate) conditions.push(lte(matches.date, filter.endDate))
    if (filter.startTime) conditions.push(gte(matches.time, `${filter.startTime}:00`))
    if (filter.endTime) conditions.push(lte(matches.time, `${filter.endTime}:00`))

    const rows = await db
      .select()
      .from(matches)
      .where(and(...conditions))
      .orderBy(asc(matches.date), asc(matches.time))
    return rows.map(mapMatch)
  }

  async listByOrganizer(organizerId: number): Promise<Match[]> {
    const rows = await db.select().from(matches).where(eq(matches.organizerId, organizerId))
    return rows.map(mapMatch)
  }

  async listForCalendar(userId: number): Promise<Match[]> {
    const rows = await db
      .select({ match: matches })
      .from(matches)
      .leftJoin(
        registrations,
        and(
          eq(registrations.matchId, matches.id),
          eq(registrations.userId, userId),
          ne(registrations.status, 'cancelled'),
        ),
      )
      .where(or(eq(matches.organizerId, userId), isNotNull(registrations.id)))
      .orderBy(asc(matches.date), asc(matches.time))

    const seen = new Set<number>()
    const result: Match[] = []
    for (const row of rows) {
      if (seen.has(row.match.id)) continue
      seen.add(row.match.id)
      result.push(mapMatch(row.match))
    }
    return result
  }
}
