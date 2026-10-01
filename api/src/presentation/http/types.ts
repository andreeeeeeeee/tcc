import type { UserRole } from '../../domain/entities/User'

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; role: UserRole }
    }
  }
}

export {}
