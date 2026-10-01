import { NotificationListener } from './notifications/NotificationListener'
import { LocalSession } from './session/LocalSession'
import { HttpApi } from './http/HttpApi'

export function createInfrastructure() {
  return { listener: new NotificationListener(), session: new LocalSession() }
}

export function createHttpClient(getToken: () => string | null) {
  return new HttpApi(import.meta.env.VITE_API_URL ?? 'http://localhost:3333', getToken)
}
