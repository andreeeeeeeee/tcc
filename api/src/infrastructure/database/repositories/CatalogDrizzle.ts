import { asc, eq } from 'drizzle-orm'
import { City } from '../../../domain/entities/City'
import { Sport } from '../../../domain/entities/Sport'
import type { CityRepository, SportRepository } from '../../../domain/repositories/Repositories'
import { db } from '../client'
import { mapCity, mapSport } from '../mappers'
import { cities, sports } from '../schema'

export class CitiesDrizzle implements CityRepository {
  async list(): Promise<City[]> {
    const rows = await db.select().from(cities).orderBy(asc(cities.name))
    return rows.map(mapCity)
  }

  async findById(id: number): Promise<City | null> {
    const [row] = await db.select().from(cities).where(eq(cities.id, id))
    return row ? mapCity(row) : null
  }
}

export class SportsDrizzle implements SportRepository {
  async list(): Promise<Sport[]> {
    const rows = await db.select().from(sports).orderBy(asc(sports.name))
    return rows.map(mapSport)
  }

  async findById(id: number): Promise<Sport | null> {
    const [row] = await db.select().from(sports).where(eq(sports.id, id))
    return row ? mapSport(row) : null
  }
}
