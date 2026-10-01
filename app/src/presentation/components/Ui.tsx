import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatDate, formatTimeRange, priceText } from '../../domain/format'
import type { MatchSummary } from '../../domain/types'

export function Button({
  variant = 'primary',
  block = false,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; block?: boolean }) {
  return <button {...props} className={`button button-${variant} ${block ? 'button-block' : ''} ${className}`.trim()} />
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  )
}

export function Alert({ children, kind = 'error' }: { children: ReactNode; kind?: 'error' | 'ok' }) {
  return <div className={kind === 'ok' ? 'alert alert-ok' : 'alert'} role="status">{children}</div>
}

export function MatchCard({ match }: { match: MatchSummary }) {
  const full = match.status === 'open' && match.confirmedCount >= match.maxPlayers
  const badge = match.status === 'cancelled' ? 'Cancelada' : full ? 'Lotada' : 'Aberta'
  const badgeClass = match.status === 'cancelled' ? 'badge badge-cancelled' : full ? 'badge badge-full' : 'badge'
  return (
    <Link className="card" to={`/matches/${match.id}`}>
      <div className="card-header">
        <span className="meta">{match.sportName}</span>
        <span className={badgeClass}>{badge}</span>
      </div>
      <h2>{match.location}</h2>
      <p className="meta">
        {formatDate(match.date)} · {formatTimeRange(match.time, match.endTime)} · {match.organizerName}
      </p>
      <p className="meta">
        {match.confirmedCount} de {match.maxPlayers} vagas · mínimo {match.minPlayers}
      </p>
      <p className="price">{priceText(match)}</p>
    </Link>
  )
}
