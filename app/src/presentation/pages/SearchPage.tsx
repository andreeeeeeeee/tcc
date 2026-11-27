import { useEffect, useState } from 'react'
import { dateFromNow, formatDate } from '../../domain/format'
import { Alert, Field, MatchCard } from '../components/Ui'
import { useApp } from '../context/AppContext'
import type { MatchSummary } from '../../domain/types'

function dateRangeLabel(startDate: string, endDate: string): string {
  if (startDate && endDate) return `Partidas de ${formatDate(startDate)} a ${formatDate(endDate)}`
  if (endDate) return `Partidas até ${formatDate(endDate)}`
  if (startDate) return `Partidas a partir de ${formatDate(startDate)}`
  return 'Partidas sem filtro de data'
}

export function SearchPage() {
  const { sports, search, version } = useApp()
  const [sportId, setSportId] = useState('')
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState(() => dateFromNow(30))
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [price, setPrice] = useState('')
  const [matches, setMatches] = useState<MatchSummary[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    search({
      sportId: sportId ? Number(sportId) : undefined,
      location: location || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      price: price ? Number(price) : undefined,
    })
      .then((list) => {
        if (active) setMatches(list)
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : 'Não foi possível buscar partidas.')
      })
    return () => {
      active = false
    }
  }, [search, version, sportId, location, startDate, endDate, startTime, endTime, price])

  return (
    <section>
      <p className="eyebrow">Rio Grande</p>
      <h1>Encontre uma partida</h1>
      <p className="intro">Veja o que está aberto e entre com a sua conta para jogar.</p>
      <details className="filters panel">
        <summary>Filtros</summary>
        <div className="grid grid-two">
          <Field label="Esporte">
            <select value={sportId} onChange={(event) => setSportId(event.target.value)}>
              <option value="">Todos</option>
              {sports.map((sport) => (
                <option key={sport.id} value={sport.id}>{sport.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Local">
            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Ginásio, quadra, bairro" />
          </Field>
          <Field label="Data inicial">
            <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </Field>
          <Field label="Data final">
            <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
          </Field>
          <Field label="A partir das">
            <input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </Field>
          <Field label="Até as">
            <input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </Field>
          <Field label="Até quanto por pessoa" hint="No valor variável, compara o mínimo por pessoa.">
            <input type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="20" />
          </Field>
        </div>
      </details>
      <p className="filter-range">{dateRangeLabel(startDate, endDate)}</p>
      {error ? <Alert>{error}</Alert> : null}
      {matches.length === 0 ? <p className="empty">Nenhuma partida aberta com esses filtros.</p> : (
        <div className="stack cards">
          {matches.map((match) => <MatchCard key={match.id} match={match} />)}
        </div>
      )}
    </section>
  )
}
