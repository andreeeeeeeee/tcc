import type { NextFunction, Request, Response } from 'express'
import type { TokenProvider } from '../../../application/ports/security'

export function requireAuth(tokens: TokenProvider) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.header('authorization')
    if (!header?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Não autenticado.' })
      return
    }
    try {
      req.user = tokens.verify(header.slice('Bearer '.length))
      next()
    } catch {
      res.status(401).json({ error: 'Sessão inválida.' })
    }
  }
}

export function optionalAuth(tokens: TokenProvider) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.header('authorization')
    if (!header?.startsWith('Bearer ')) {
      next()
      return
    }
    try {
      req.user = tokens.verify(header.slice('Bearer '.length))
      next()
    } catch {
      res.status(401).json({ error: 'Sessão inválida.' })
    }
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ error: 'Sem permissão para esta ação.' })
    return
  }
  next()
}
