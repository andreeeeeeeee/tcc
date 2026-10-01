import type { PublicUser } from '../../domain/types'

const KEY = 'integra.session'

export class LocalSession {
  load(): PublicUser | null {
    const text = localStorage.getItem(KEY)
    if (!text) return null
    try {
      return JSON.parse(text) as PublicUser
    } catch {
      return null
    }
  }

  save(user: PublicUser) {
    localStorage.setItem(KEY, JSON.stringify(user))
  }

  clear() {
    localStorage.removeItem(KEY)
  }
}
