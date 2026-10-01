import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { MatchFilter, NewMatch, NewUser, PublicUser } from '../../domain/types'
import { createInfrastructure } from '../../infrastructure/composition'

interface AppState {
  session: PublicUser | null
  version: number
  unreadCount: number
  cities: ReturnType<typeof createInfrastructure>['store']['cities']
  sports: ReturnType<typeof createInfrastructure>['store']['sports']
  signIn: (email: string, password: string) => Promise<void>
  signUp: (data: NewUser) => Promise<void>
  signOut: () => void
  search: (filter: MatchFilter) => Promise<ReturnType<Store['search']>>
  getMatch: (id: number) => Promise<ReturnType<Store['get']>>
  createMatch: (data: NewMatch) => Promise<ReturnType<Store['create']>>
  cancelMatch: (id: number) => Promise<void>
  join: (id: number) => Promise<void>
  joinWaitlist: (id: number) => Promise<void>
  cancelRegistration: (id: number) => Promise<void>
  calendar: () => Promise<ReturnType<Store['calendar']>>
  notifications: () => Promise<ReturnType<Store['listNotifications']>>
  markAsRead: (id: number) => Promise<void>
  listUsers: () => Promise<ReturnType<Store['listUsers']>>
  deleteUser: (id: number) => Promise<void>
  deleteMyAccount: () => Promise<void>
}

type Store = ReturnType<typeof createInfrastructure>['store']

const Context = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const infrastructure = useMemo(() => createInfrastructure(), [])
  const [session, setSession] = useState<PublicUser | null>(() => infrastructure.session.load())
  const [version, setVersion] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)

  function refresh() {
    setVersion((value) => value + 1)
  }

  useEffect(() => {
    infrastructure.listener.setUser(session?.id ?? null)
  }, [infrastructure, session])

  useEffect(() => {
    if (!session) {
      setUnreadCount(0)
      return
    }
    const count = infrastructure.store.listNotifications(session.id).filter((item) => !item.read).length
    setUnreadCount(count)
  }, [infrastructure, session, version])

  const value = useMemo<AppState>(() => {
    const requireSession = () => {
      if (!session) throw new Error('Não autenticado.')
      return session
    }
    return {
      session,
      version,
      unreadCount,
      cities: infrastructure.store.cities,
      sports: infrastructure.store.sports,
      async signIn(email, password) {
        const user = infrastructure.store.authenticate(email, password)
        infrastructure.session.save(user)
        setSession(user)
      },
      async signUp(data) {
        const user = infrastructure.store.register(data)
        infrastructure.session.save(user)
        setSession(user)
      },
      signOut() {
        infrastructure.session.clear()
        setSession(null)
      },
      async search(filter) {
        return infrastructure.store.search(filter)
      },
      async getMatch(id) {
        return infrastructure.store.get(id, session?.id)
      },
      async createMatch(data) {
        const detail = infrastructure.store.create(requireSession().id, data)
        refresh()
        return detail
      },
      async cancelMatch(id) {
        infrastructure.store.cancelMatch(requireSession().id, id)
        refresh()
      },
      async join(id) {
        infrastructure.store.join(requireSession().id, id, false)
        refresh()
      },
      async joinWaitlist(id) {
        infrastructure.store.join(requireSession().id, id, true)
        refresh()
      },
      async cancelRegistration(id) {
        infrastructure.store.cancelRegistration(requireSession().id, id)
        refresh()
      },
      async calendar() {
        return infrastructure.store.calendar(requireSession().id)
      },
      async notifications() {
        return infrastructure.store.listNotifications(requireSession().id)
      },
      async markAsRead(id) {
        infrastructure.store.markAsRead(requireSession().id, id)
        refresh()
      },
      async listUsers() {
        requireSession()
        return infrastructure.store.listUsers()
      },
      async deleteUser(id) {
        infrastructure.store.delete(requireSession().id, id)
        refresh()
      },
      async deleteMyAccount() {
        const current = requireSession()
        infrastructure.store.delete(current.id, current.id)
        infrastructure.session.clear()
        setSession(null)
        refresh()
      },
    }
  }, [infrastructure, session, version, unreadCount])

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useApp() {
  const context = useContext(Context)
  if (!context) throw new Error('Aplicação indisponível.')
  return context
}
