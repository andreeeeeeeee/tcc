import { useEffect, useState } from 'react'
import { cityLabel } from '../../infrastructure/notifications/NotificationListener'
import type { PublicUser } from '../../domain/types'
import { Alert, Button } from '../components/Ui'
import { useApp } from '../context/AppContext'

export function AdminPage() {
  const { session, listUsers, deleteUser, version } = useApp()
  const [users, setUsers] = useState<PublicUser[]>([])
  const [error, setError] = useState('')
  const [targetId, setTargetId] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    listUsers().then((list) => {
      if (active) setUsers(list)
    })
    return () => {
      active = false
    }
  }, [listUsers, version])

  async function remove(id: number) {
    setError('')
    try {
      await deleteUser(id)
      setTargetId(null)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível excluir.')
    }
  }

  return (
    <section>
      <p className="eyebrow">Administração</p>
      <h1>Usuários</h1>
      <p className="intro">A exclusão remove a conta e o histórico, e cancela as partidas abertas da pessoa.</p>
      {error ? <Alert>{error}</Alert> : null}
      <div className="stack">
      {users.map((user) => (
        <article key={user.id} className="card">
          <div className="card-header">
            <h2>{user.name}</h2>
            <span className="badge badge-neutral">{user.role === 'admin' ? 'Admin' : 'Usuário'}</span>
          </div>
          <p className="meta">{user.email} · {user.phone}</p>
          <p className="meta">{cityLabel(user.city)}</p>
          {user.id !== session?.id ? (
            targetId === user.id ? (
              <div className="actions-inline">
                <Button variant="danger" onClick={() => remove(user.id)}>Confirmar exclusão</Button>
                <Button variant="ghost" onClick={() => setTargetId(null)}>Voltar</Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setTargetId(user.id)}>Excluir</Button>
            )
          ) : <p className="meta">Esta é a sua conta. Exclua pelo perfil.</p>}
        </article>
      ))}
      </div>
    </section>
  )
}
