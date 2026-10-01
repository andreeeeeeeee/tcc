import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cityLabel } from '../../infrastructure/notifications/NotificationListener'
import { Alert, Button } from '../components/Ui'
import { useApp } from '../context/AppContext'

export function ProfilePage() {
  const { session, signOut, deleteMyAccount } = useApp()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  if (!session) return null

  async function remove() {
    setError('')
    try {
      await deleteMyAccount()
      navigate('/')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível excluir a conta.')
    }
  }

  return (
    <section>
      <h1>{session.name}</h1>
      <p className="intro">{session.role === 'admin' ? 'Administrador' : 'Praticante'}</p>
      <div className="panel">
        <p>{session.email}</p>
        <p>{session.phone}</p>
        <p>{cityLabel(session.city)}</p>
      </div>
      <div className="actions">
        {session.role === 'admin' ? (
          <Link className="button button-secondary button-block" to="/admin/users">Gerenciar usuários</Link>
        ) : null}
        <Button variant="ghost" block onClick={signOut}>Sair</Button>
        {confirming ? (
          <>
            <Alert>A conta, as partidas que você organiza e o seu histórico serão apagados.</Alert>
            <Button variant="danger" block onClick={remove}>Excluir minha conta</Button>
            <Button variant="ghost" block onClick={() => setConfirming(false)}>Voltar</Button>
          </>
        ) : (
          <Button variant="danger" block onClick={() => setConfirming(true)}>Excluir conta</Button>
        )}
        {error ? <Alert>{error}</Alert> : null}
      </div>
    </section>
  )
}
