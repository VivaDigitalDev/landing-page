import { useMemo, useState } from 'react'
import { actualizarPieza, ESTADOS } from '../lib/data.js'

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

// piezas: [{ id, title, status, scheduledDates: ['YYYY-MM-DD', ...], clientName? }]
// Una pieza que se repite varias veces en el mes aparece en cada una de sus fechas,
// pero sigue siendo una sola pieza: se edita y revisa una sola vez.
// editable: habilita arrastrar una pieza a otra fecha y cambiarle el estado al toque
// (solo en el calendario del admin; el del cliente queda de solo lectura).
export default function Calendario({ piezas, onSelect, editable = false }) {
  const hoy = new Date()
  const [cursor, setCursor] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1))
  const [arrastrando, setArrastrando] = useState(null) // { pieceId, fechaOrigen }
  const [sobreCelda, setSobreCelda] = useState(null)
  const [aviso, setAviso] = useState(null) // { mensaje, deshacer? }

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

  async function moverFecha(pieceId, fechaOrigen, fechaDestino) {
    const pieza = piezas.find((p) => p.id === pieceId)
    if (!pieza) return
    const nuevas = [...new Set((pieza.scheduledDates || []).map((f) => (f === fechaOrigen ? fechaDestino : f)))].sort()
    await actualizarPieza(pieceId, { scheduledDates: nuevas })
  }

  async function soltarEnFecha(fechaDestino) {
    const actual = arrastrando
    setArrastrando(null)
    setSobreCelda(null)
    if (!actual || actual.fechaOrigen === fechaDestino) return
    try {
      await moverFecha(actual.pieceId, actual.fechaOrigen, fechaDestino)
      setAviso({
        mensaje: `Movido al ${fechaDestino.split('-').reverse().join('/')}.`,
        deshacer: () => moverFecha(actual.pieceId, fechaDestino, actual.fechaOrigen).then(() => setAviso(null)),
      })
      setTimeout(() => setAviso((a) => (a?.mensaje.startsWith('Movido') ? null : a)), 6000)
    } catch {
      setAviso({ mensaje: 'No se pudo reprogramar. Probá de nuevo.' })
      setTimeout(() => setAviso((a) => (a?.mensaje.includes('reprogramar') ? null : a)), 6000)
    }
  }

  async function cambiarEstado(pieceId, status) {
    try {
      await actualizarPieza(pieceId, { status })
    } catch {
      setAviso({ mensaje: 'No se pudo cambiar el estado. Probá de nuevo.' })
      setTimeout(() => setAviso((a) => (a?.mensaje.includes('estado') ? null : a)), 6000)
    }
  }

  return (
    <div className="crm-cal">
      <div className="crm-cal__header">
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>←</button>
        <strong>{MESES[cursor.getMonth()]} {cursor.getFullYear()}</strong>
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>→</button>
      </div>
      {aviso && (
        <p className="crm-cal__aviso">
          {aviso.mensaje}{' '}
          {aviso.deshacer && <button className="crm-cal__aviso-deshacer" onClick={aviso.deshacer}>Deshacer</button>}
        </p>
      )}
      <div className="crm-cal__body">
        <div className="crm-cal__grid crm-cal__grid--dias">
          {DIAS.map((d, i) => <div key={i} className="crm-cal__dia-nombre">{d}</div>)}
        </div>
        <div className="crm-cal__grid">
          {celdas.map((dia, i) => {
            if (dia === null) return <div key={i} className="crm-cal__celda crm-cal__celda--vacia" />
            const iso = fechaISO(dia)
            const items = porDia[iso] || []
            return (
              <div
                key={i}
                className={`crm-cal__celda ${editable && sobreCelda === iso ? 'crm-cal__celda--sobre' : ''}`}
                onDragOver={editable ? (e) => { e.preventDefault(); setSobreCelda(iso) } : undefined}
                onDragLeave={editable ? () => setSobreCelda((s) => (s === iso ? null : s)) : undefined}
                onDrop={editable ? (e) => { e.preventDefault(); soltarEnFecha(iso) } : undefined}
              >
                <span className="crm-cal__num">{dia}</span>
                {items.map((p) => (
                  <div key={p.id} className="crm-cal__item-wrap">
                    <button
                      className="crm-cal__item"
                      draggable={editable}
                      onDragStart={editable ? () => setArrastrando({ pieceId: p.id, fechaOrigen: iso }) : undefined}
                      onDragEnd={editable ? () => { setArrastrando(null); setSobreCelda(null) } : undefined}
                      onClick={() => onSelect?.(p)}
                      title={p.title}
                    >
                      {p.clientName ? `${p.clientName}: ` : ''}{p.title}
                    </button>
                    {editable && (
                      <select
                        className="crm-cal__item-status"
                        value={p.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => cambiarEstado(p.id, e.target.value)}
                      >
                        {ESTADOS.map((est) => <option key={est.id} value={est.id}>{est.label}</option>)}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
      {Object.values(porDia).flat().length === 0 && (
        <p className="crm-muted">Todavía no hay piezas con fecha de publicación agendada.</p>
      )}
    </div>
  )
}
