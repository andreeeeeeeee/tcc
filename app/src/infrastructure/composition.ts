import { InMemoryStore } from './mock/InMemoryStore'
import { createSeedData } from './mock/seed'
import { NotificationListener } from './notifications/NotificationListener'
import { LocalSession } from './session/LocalSession'
import { HttpApi } from './http/HttpApi'

export function createInfrastructure() {
  const listener = new NotificationListener()
  const store = new InMemoryStore(createSeedData(), listener)
  return { store, listener, session: new LocalSession() }
}

export function createHttpClient(getToken: () => string | null) {
  return new HttpApi(import.meta.env.VITE_API_URL ?? 'http://localhost:3333', getToken)
}
