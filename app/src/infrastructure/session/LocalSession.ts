import type { PublicUser } from '../../domain/types'

const KEY = 'tcc.session'

export interface StoredSession {
  token: string
  user: PublicUser
}

export class LocalSession {
  load(): StoredSession | null {
    const text = localStorage.getItem(KEY)
    if (!text) return null
    try {
      const parsed = JSON.parse(text) as StoredSession
      if (!parsed?.token || !parsed?.user?.id) return null
      return parsed
    } catch {
      return null
    }
  }

  save(session: StoredSession) {
    localStorage.setItem(KEY, JSON.stringify(session))
  }

  clear() {
    localStorage.removeItem(KEY)
  }
}
