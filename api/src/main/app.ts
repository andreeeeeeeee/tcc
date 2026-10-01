import cors from 'cors'
import express from 'express'
import type { Container } from './container'
import { errorMiddleware } from '../presentation/http/middlewares/errors'
import { routes } from '../presentation/http/routes'
import '../presentation/http/types'

export function createApp(container: Container) {
  const app = express()
  app.use(cors())
  app.use(express.json())
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })
  app.use(routes(container))
  app.use((_req, res) => {
    res.status(404).json({ error: 'Rota não encontrada.' })
  })
  app.use(errorMiddleware)
  return app
}
