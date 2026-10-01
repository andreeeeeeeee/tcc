import { eq, inArray } from 'drizzle-orm'
import { User, type UserRole } from '../../../domain/entities/User'
import type { UserRepository } from '../../../domain/repositories/Repositories'
import { db } from '../client'
import { mapUser } from '../mappers'
import { users } from '../schema'

export class UsersDrizzle implements UserRepository {
  async create(data: {
    name: string
    phone: string
    email: string
    passwordHash: string
    role: UserRole
    cityId: number
  }): Promise<User> {
    const [row] = await db.insert(users).values(data).returning()
    return mapUser(row)
  }

  async findById(id: number): Promise<User | null> {
    const [row] = await db.select().from(users).where(eq(users.id, id))
    return row ? mapUser(row) : null
  }

  async findByEmail(email: string): Promise<User | null> {
    const [row] = await db.select().from(users).where(eq(users.email, email))
    return row ? mapUser(row) : null
  }

  async list(): Promise<User[]> {
    const rows = await db.select().from(users).orderBy(users.name)
    return rows.map(mapUser)
  }

  async listByIds(ids: number[]): Promise<User[]> {
    if (ids.length === 0) return []
    const rows = await db.select().from(users).where(inArray(users.id, ids))
    return rows.map(mapUser)
  }

  async delete(id: number): Promise<void> {
    await db.delete(users).where(eq(users.id, id))
  }
}
