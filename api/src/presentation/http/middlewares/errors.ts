import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { ApplicationError } from '../../../domain/errors/Errors'

export function errorMiddleware(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    res.status(400).json({ error: error.issues.map((issue) => issue.message).join(' ') })
    return
  }
  if (error instanceof ApplicationError) {
    res.status(error.statusCode).json({ error: error.message })
    return
  }
  console.error(error)
  res.status(500).json({ error: 'Erro interno do servidor.' })
}
