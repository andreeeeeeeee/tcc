import { Router } from 'express'
import type { Container } from '../../main/container'
import { optionalAuth, requireAdmin, requireAuth } from './middlewares/auth'

export function routes(container: Container) {
  const router = Router()
  const auth = requireAuth(container.tokens)
  const optional = optionalAuth(container.tokens)
  const { auth: access, catalog, matches, registrations, calendar, notifications, users } = container.controllers

  router.post('/auth/register', access.register)
  router.post('/auth/login', access.login)
  router.get('/cities', catalog.cities)
  router.get('/sports', catalog.sports)
  router.get('/matches', matches.search)
  router.get('/matches/:id', optional, matches.get)
  router.post('/matches', auth, matches.create)
  router.post('/matches/recurring', auth, matches.createRecurring)
  router.post('/matches/:id/cancellation', auth, matches.cancel)
  router.post('/matches/:id/registrations', auth, registrations.create)
  router.delete('/matches/:id/registrations/me', auth, registrations.cancel)
  router.get('/calendar', auth, calendar.list)
  router.get('/notifications', auth, notifications.list)
  router.patch('/notifications/:id/read', auth, notifications.markRead)
  router.get('/users/me', auth, users.me)
  router.delete('/users/me', auth, users.deleteMe)
  router.get('/admin/users', auth, requireAdmin, users.list)
  router.delete('/admin/users/:id', auth, requireAdmin, users.delete)

  return router
}
