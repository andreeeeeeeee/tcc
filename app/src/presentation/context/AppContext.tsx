import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { CalendarItem, City, MatchDetail, MatchFilter, MatchSummary, NewMatch, NewRecurringMatch, NewUser, Notification, PublicUser, Sport } from '../../domain/types'
import { createHttpClient, createInfrastructure } from '../../infrastructure/composition'

interface AppState {
  session: PublicUser | null
  version: number
  unreadCount: number
  cities: City[]
  sports: Sport[]
  signIn: (email: string, password: string) => Promise<void>
  signUp: (data: NewUser) => Promise<void>
  signOut: () => void
  search: (filter: MatchFilter) => Promise<MatchSummary[]>
  getMatch: (id: number) => Promise<MatchDetail>
  createMatch: (data: NewMatch) => Promise<MatchDetail>
  createRecurringMatch: (data: NewRecurringMatch) => Promise<MatchDetail>
  cancelMatch: (id: number) => Promise<void>
  join: (id: number) => Promise<void>
  joinWaitlist: (id: number) => Promise<void>
  cancelRegistration: (id: number) => Promise<void>
  calendar: () => Promise<CalendarItem[]>
  notifications: () => Promise<Notification[]>
  markAsRead: (id: number) => Promise<void>
  listUsers: () => Promise<PublicUser[]>
  deleteUser: (id: number) => Promise<void>
  deleteMyAccount: () => Promise<void>
}

const Context = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const infrastructure = useMemo(() => createInfrastructure(), [])
  const tokenRef = useRef(infrastructure.session.load()?.token ?? null)
  const api = useMemo(() => createHttpClient(() => tokenRef.current), [infrastructure])
  const [session, setSession] = useState<PublicUser | null>(() => infrastructure.session.load()?.user ?? null)
  const [cities, setCities] = useState<City[]>([])
  const [sports, setSports] = useState<Sport[]>([])
  const [version, setVersion] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)
  const seenNotifications = useRef(new Set<number>())
  const notificationsReady = useRef(false)

  function refresh() {
    setVersion((value) => value + 1)
  }

  useEffect(() => {
    infrastructure.listener.setUser(session?.id ?? null)
    seenNotifications.current = new Set()
    notificationsReady.current = false
  }, [infrastructure, session])

  useEffect(() => {
    let active = true
    api.listCities().then((list) => {
      if (active) setCities(list)
    }).catch(() => {})
    api.listSports().then((list) => {
      if (active) setSports(list)
    }).catch(() => {})
    return () => {
      active = false
    }
  }, [api])

  useEffect(() => {
    if (!session) {
      setUnreadCount(0)
      return
    }
    let active = true
    api.notifications().then((list) => {
      if (!active) return
      setUnreadCount(list.filter((item) => !item.read).length)
      if (!notificationsReady.current) {
        for (const item of list) seenNotifications.current.add(item.id)
        notificationsReady.current = true
        return
      }
      for (const item of list) {
        if (seenNotifications.current.has(item.id)) continue
        seenNotifications.current.add(item.id)
        if (!item.read) infrastructure.listener.receive(item)
      }
    }).catch(() => {
      if (active) setUnreadCount(0)
    })
    return () => {
      active = false
    }
  }, [api, infrastructure, session, version])

  const value = useMemo<AppState>(() => {
    const requireSession = () => {
      if (!session) throw new Error('Não autenticado.')
      return session
    }
    const remember = (token: string, user: PublicUser) => {
      tokenRef.current = token
      infrastructure.session.save({ token, user })
      setSession(user)
    }
    return {
      session,
      version,
      unreadCount,
      cities,
      sports,
      async signIn(email, password) {
        const result = await api.login(email, password)
        remember(result.token, result.user)
      },
      async signUp(data) {
        const result = await api.register(data)
        remember(result.token, result.user)
      },
      signOut() {
        tokenRef.current = null
        infrastructure.session.clear()
        setSession(null)
      },
      search(filter) {
        return api.search(filter)
      },
      getMatch(id) {
        return api.get(id)
      },
      async createMatch(data) {
        requireSession()
        const detail = await api.create(data)
        refresh()
        return detail
      },
      async createRecurringMatch(data) {
        requireSession()
        const detail = await api.createRecurring(data)
        refresh()
        return detail
      },
      async cancelMatch(id) {
        requireSession()
        await api.cancelMatch(id)
        refresh()
      },
      async join(id) {
        requireSession()
        await api.join(id, false)
        refresh()
      },
      async joinWaitlist(id) {
        requireSession()
        await api.join(id, true)
        refresh()
      },
      async cancelRegistration(id) {
        requireSession()
        await api.cancelRegistration(id)
        refresh()
      },
      calendar() {
        requireSession()
        return api.calendar()
      },
      notifications() {
        requireSession()
        return api.notifications()
      },
      async markAsRead(id) {
        requireSession()
        await api.markAsRead(id)
        refresh()
      },
      listUsers() {
        requireSession()
        return api.listUsers()
      },
      async deleteUser(id) {
        requireSession()
        await api.deleteUser(id)
        refresh()
      },
      async deleteMyAccount() {
        requireSession()
        await api.deleteMyAccount()
        tokenRef.current = null
        infrastructure.session.clear()
        setSession(null)
        refresh()
      },
    }
  }, [api, cities, infrastructure, session, sports, version, unreadCount])

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useApp() {
  const context = useContext(Context)
  if (!context) throw new Error('Aplicação indisponível.')
  return context
}
