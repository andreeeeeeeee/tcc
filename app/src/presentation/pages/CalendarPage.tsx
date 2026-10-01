import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatTimeRange, priceText, todayIso } from '../../domain/format'
import type { CalendarItem } from '../../domain/types'
import { Button } from '../components/Ui'
import { useApp } from '../context/AppContext'

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

function dayIso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function CalendarPage() {
  const { calendar, version } = useApp()
  const today = todayIso()
  const start = new Date()
  const [year, setYear] = useState(start.getFullYear())
  const [month, setMonth] = useState(start.getMonth())
  const [selected, setSelected] = useState(today)
  const [items, setItems] = useState<CalendarItem[]>([])

  useEffect(() => {
    let active = true
    calendar().then((list) => {
      if (active) setItems(list)
    })
    return () => {
      active = false
    }
  }, [calendar, version])

  const daysWithMatch = useMemo(() => new Set(items.map((item) => item.date)), [items])
  const title = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1))
  const firstWeekday = new Date(year, month, 1).getDay()
  const dayCount = new Date(year, month + 1, 0).getDate()
  const cells: Array<string | null> = [...Array(firstWeekday).fill(null)]
  for (let day = 1; day <= dayCount; day += 1) cells.push(dayIso(year, month, day))
  const ofDay = items.filter((item) => item.date === selected)

  function changeMonth(delta: number) {
    const date = new Date(year, month + delta, 1)
    setYear(date.getFullYear())
    setMonth(date.getMonth())
  }

  return (
    <section>
      <h1>Calendário</h1>
      <p className="intro">Partidas que você organiza ou nas quais está inscrito.</p>
      <div className="calendar-header">
        <Button variant="ghost" type="button" onClick={() => changeMonth(-1)} aria-label="Mês anterior">‹</Button>
        <strong>{title}</strong>
        <Button variant="ghost" type="button" onClick={() => changeMonth(1)} aria-label="Próximo mês">›</Button>
      </div>
      <div className="month-grid" aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="month-grid">
        {cells.map((iso, index) => (
          iso ? (
            <button
              key={iso}
              type="button"
              className={`day${daysWithMatch.has(iso) ? ' marked' : ''}${iso === selected ? ' selected' : ''}${iso === today ? ' today' : ''}`}
              onClick={() => setSelected(iso)}
            >
              {Number(iso.slice(-2))}
            </button>
          ) : <span key={`empty-${index}`} />
        ))}
      </div>
      <div className="panel">
        <h2>{new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long' }).format(new Date(`${selected}T00:00:00`))}</h2>
        {ofDay.length === 0 ? <p className="empty">Nenhuma partida neste dia.</p> : null}
        {ofDay.map((item) => (
          <Link key={item.id} className="card" to={`/matches/${item.id}`}>
            <div className="card-header">
              <strong>{item.sportName}</strong>
              <span className="meta">{formatTimeRange(item.time, item.endTime)}</span>
            </div>
            <p>{item.location}</p>
            <p className="meta">{item.roles.map(roleLabel).join(' · ')} · {item.status === 'cancelled' ? 'Cancelada' : 'Aberta'}</p>
            <p className="price">{priceText(item)}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function roleLabel(role: CalendarItem['roles'][number]) {
  if (role === 'organizer') return 'Organizador'
  if (role === 'confirmed') return 'Confirmado'
  return 'Suplente'
}
