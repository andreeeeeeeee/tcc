import type {
  CalendarItem,
  City,
  MatchDetail,
  MatchFilter,
  MatchSummary,
  NewMatch,
  NewRecurringMatch,
  NewUser,
  Notification,
  PublicUser,
  Sport,
} from '../../domain/types'

export class HttpApi {
  constructor(
    private readonly base: string,
    private readonly getToken: () => string | null,
  ) {}

  listCities(): Promise<City[]> {
    return this.request('/cities')
  }

  listSports(): Promise<Sport[]> {
    return this.request('/sports')
  }

  login(email: string, password: string): Promise<{ token: string; user: PublicUser }> {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  }

  register(data: NewUser): Promise<{ token: string; user: PublicUser }> {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(data) })
  }

  search(filter: MatchFilter): Promise<MatchSummary[]> {
    const params = new URLSearchParams()
    if (filter.sportId) params.set('sportId', String(filter.sportId))
    if (filter.location) params.set('location', filter.location)
    if (filter.startDate) params.set('startDate', filter.startDate)
    if (filter.endDate) params.set('endDate', filter.endDate)
    if (filter.startTime) params.set('startTime', filter.startTime)
    if (filter.endTime) params.set('endTime', filter.endTime)
    if (filter.price != null) params.set('price', String(filter.price))
    const query = params.size ? `?${params}` : ''
    return this.request(`/matches${query}`)
  }

  get(id: number): Promise<MatchDetail> {
    return this.request(`/matches/${id}`)
  }

  create(data: NewMatch): Promise<MatchDetail> {
    return this.request('/matches', { method: 'POST', body: JSON.stringify(data) })
  }

  createRecurring(data: NewRecurringMatch): Promise<MatchDetail> {
    return this.request('/matches/recurring', { method: 'POST', body: JSON.stringify(data) })
  }

  cancelMatch(id: number): Promise<MatchDetail> {
    return this.request(`/matches/${id}/cancellation`, { method: 'POST' })
  }

  join(id: number, asWaitlist: boolean): Promise<MatchDetail> {
    return this.request(`/matches/${id}/registrations`, {
      method: 'POST',
      body: JSON.stringify({ asWaitlist }),
    })
  }

  cancelRegistration(id: number): Promise<MatchDetail> {
    return this.request(`/matches/${id}/registrations/me`, { method: 'DELETE' })
  }

  calendar(): Promise<CalendarItem[]> {
    return this.request('/calendar')
  }

  notifications(): Promise<Notification[]> {
    return this.request('/notifications')
  }

  markAsRead(id: number): Promise<Notification> {
    return this.request(`/notifications/${id}/read`, { method: 'PATCH' })
  }

  profile(): Promise<PublicUser> {
    return this.request('/users/me')
  }

  deleteMyAccount(): Promise<void> {
    return this.request('/users/me', { method: 'DELETE' })
  }

  listUsers(): Promise<PublicUser[]> {
    return this.request('/admin/users')
  }

  deleteUser(id: number): Promise<void> {
    return this.request(`/admin/users/${id}`, { method: 'DELETE' })
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = this.getToken()
    const response = await fetch(`${this.base}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    if (response.status === 204) return undefined as T
    const body = (await response.json().catch(() => ({ error: 'Falha na API.' }))) as { error?: string }
    if (!response.ok) throw new Error(body.error ?? 'Falha na API.')
    return body as T
  }
}
