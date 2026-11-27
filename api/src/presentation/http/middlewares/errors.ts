import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { ApplicationError } from '../../../domain/errors/Errors'

interface DatabaseErrorShape {
  code?: unknown
  constraint?: unknown
  cause?: unknown
}

function sqlState(error: unknown): { code: string; constraint?: string } | null {
  const seen = new Set<unknown>()
  let current: unknown = error
  while (current && typeof current === 'object' && !seen.has(current)) {
    seen.add(current)
    const candidate = current as DatabaseErrorShape
    if (typeof candidate.code === 'string' && /^[0-9A-Z]{5}$/.test(candidate.code)) {
      return {
        code: candidate.code,
        constraint: typeof candidate.constraint === 'string' ? candidate.constraint : undefined,
      }
    }
    current = candidate.cause
  }
  return null
}

function databaseResponse(error: unknown): { status: number; message: string } | null {
  const db = sqlState(error)
  if (!db) return null
  if (db.code === '22003') return { status: 422, message: 'Valor fora do limite aceito.' }
  if (db.code === '23505' && db.constraint === 'users_email_unique') {
    return { status: 409, message: 'E-mail já cadastrado.' }
  }
  if (db.code === '23503') return { status: 404, message: 'Registro não encontrado.' }
  if (db.code === '23514') return { status: 422, message: 'Os dados informados não atendem às regras da partida.' }
  return null
}

export function errorMiddleware(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    res.status(400).json({ error: error.issues.map((issue) => issue.message).join(' ') })
    return
  }
  if (error instanceof ApplicationError) {
    res.status(error.statusCode).json({ error: error.message })
    return
  }
  const mapped = databaseResponse(error)
  if (mapped) {
    res.status(mapped.status).json({ error: mapped.message })
    return
  }
  console.error(error)
  res.status(500).json({ error: 'Erro interno do servidor.' })
}
