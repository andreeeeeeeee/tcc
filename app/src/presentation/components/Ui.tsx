import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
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

export function Occupancy({
  confirmed,
  max,
  cancelled = false,
}: {
  confirmed: number
  max: number
  cancelled?: boolean
}) {
  const ratio = max > 0 ? Math.min(100, Math.round((confirmed / max) * 100)) : 0
  const full = !cancelled && confirmed >= max
  const tone = cancelled ? 'cancelled' : full ? 'full' : ''
  return (
    <div
      className={`occupancy${tone ? ` ${tone}` : ''}`}
      style={{ '--fill': `${cancelled ? 100 : ratio}%` } as CSSProperties}
      aria-hidden="true"
    >
      <span />
    </div>
  )
}

export function MatchCard({ match }: { match: MatchSummary }) {
  const cancelled = match.status === 'cancelled'
  const full = !cancelled && match.confirmedCount >= match.maxPlayers
  const badge = cancelled ? 'Cancelada' : full ? 'Lotada' : 'Aberta'
  const badgeClass = cancelled ? 'badge badge-cancelled' : full ? 'badge badge-full' : 'badge'
  const tone = cancelled ? 'is-cancelled' : full ? 'is-full' : ''
  return (
    <Link className={`card${tone ? ` ${tone}` : ''}`} to={`/matches/${match.id}`}>
      <div className="card-header">
        <span className="eyebrow">{match.sportName}</span>
        <span className={badgeClass}>{badge}</span>
      </div>
      <h2>{match.location}</h2>
      <p className="meta">
        {formatDate(match.date)} · {formatTimeRange(match.time, match.endTime)} · {match.organizerName}
      </p>
      <p className="meta">
        {match.confirmedCount} de {match.maxPlayers} vagas · mínimo {match.minPlayers}
      </p>
      <Occupancy confirmed={match.confirmedCount} max={match.maxPlayers} cancelled={cancelled} />
      <p className="price">{priceText(match)}</p>
    </Link>
  )
}
