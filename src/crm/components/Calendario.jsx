import { useMemo, useState } from 'react'
import EstadoBadge from './EstadoBadge.jsx'

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

// piezas: [{ id, title, status, scheduledDates: ['YYYY-MM-DD', ...], clientName? }]
// Una pieza que se repite varias veces en el mes aparece en cada una de sus fechas,
// pero sigue siendo una sola pieza: se edita y revisa una sola vez.
export default function Calendario({ piezas, onSelect }) {
  const hoy = new Date()
  const [cursor, setCursor] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1))

  const porDia = useMemo(() => {
    const map = {}
    for (const p of piezas) {
      for (const fecha of p.scheduledDates || []) {
        (map[fecha] ||= []).push(p)
      }
    }
    return map
  }, [piezas])

  const primerDiaSemana = (new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay() + 6) % 7
  const diasEnMes = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
  const celdas = [...Array(primerDiaSemana).fill(null), ...Array(diasEnMes).keys()].map((d) => (d === null ? null : d + 1))

  const fechaISO = (dia) => {
    const mm = String(cursor.getMonth() + 1).padStart(2, '0')
    const dd = String(dia).padStart(2, '0')
    return `${cursor.getFullYear()}-${mm}-${dd}`
  }

  return (
    <div className="crm-cal">
      <div className="crm-cal__header">
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>←</button>
        <strong>{MESES[cursor.getMonth()]} {cursor.getFullYear()}</strong>
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>→</button>
      </div>
      <div className="crm-cal__grid crm-cal__grid--dias">
        {DIAS.map((d, i) => <div key={i} className="crm-cal__dia-nombre">{d}</div>)}
      </div>
      <div className="crm-cal__grid">
        {celdas.map((dia, i) => {
          if (dia === null) return <div key={i} className="crm-cal__celda crm-cal__celda--vacia" />
          const iso = fechaISO(dia)
          const items = porDia[iso] || []
          return (
            <div key={i} className="crm-cal__celda">
              <span className="crm-cal__num">{dia}</span>
              {items.map((p) => (
                <button key={p.id} className="crm-cal__item" onClick={() => onSelect?.(p)} title={p.title}>
                  {p.clientName ? `${p.clientName}: ` : ''}{p.title}
                </button>
              ))}
            </div>
          )
        })}
      </div>
      {Object.values(porDia).flat().length === 0 && (
        <p className="crm-muted">Todavía no hay piezas con fecha de publicación agendada.</p>
      )}
    </div>
  )
}
