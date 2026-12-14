import { useMemo, useState } from 'react'
import { actualizarPieza, ESTADOS, labelEstado, formatearFecha } from '../lib/data.js'

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

// piezas: [{ id, title, status, scheduledDates: ['YYYY-MM-DD', ...], clientName? }]
// Una pieza que se repite varias veces en el mes aparece en cada una de sus fechas,
// pero sigue siendo una sola pieza: se edita y revisa una sola vez.
// editable: habilita arrastrar una pieza a otra fecha (el estado se cambia desde la
// ficha de la pieza, no acá); solo en el calendario del admin, el del cliente es de solo lectura.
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

  async function reprogramar(pieceId, fechaOrigen, fechaDestino) {
    if (!fechaDestino || fechaOrigen === fechaDestino) return
    try {
      await moverFecha(pieceId, fechaOrigen, fechaDestino)
      setAviso({
        mensaje: `Movido al ${formatearFecha(fechaDestino)}.`,
        deshacer: () => moverFecha(pieceId, fechaDestino, fechaOrigen).then(() => setAviso(null)),
      })
      setTimeout(() => setAviso((a) => (a?.mensaje.startsWith('Movido') ? null : a)), 6000)
    } catch {
      setAviso({ mensaje: 'No se pudo reprogramar. Probá de nuevo.' })
      setTimeout(() => setAviso((a) => (a?.mensaje.includes('reprogramar') ? null : a)), 6000)
    }
  }

  async function soltarEnFecha(fechaDestino) {
    const actual = arrastrando
    setArrastrando(null)
    setSobreCelda(null)
    if (!actual) return
    await reprogramar(actual.pieceId, actual.fechaOrigen, fechaDestino)
  }

  // Vista agenda (<760px): un listado vertical en vez de la grilla de 7 columnas,
  // que en una pantalla de celular solo entra de a ~4 días por vez. Reprogramar acá
  // es con un <input type="date"> en vez de arrastrar, porque el drag-and-drop nativo
  // de HTML no responde al tacto.
  const mesActualStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`
  const diasConItems = Object.keys(porDia).filter((f) => f.startsWith(mesActualStr)).sort()

  const fechaLegible = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    const texto = new Date(y, m - 1, d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
    return texto.charAt(0).toUpperCase() + texto.slice(1)
  }

  return (
    <div className="crm-cal">
      <div className="crm-cal__header">
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>←</button>
        <strong>{MESES[cursor.getMonth()]} {cursor.getFullYear()}</strong>
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>→</button>
      </div>
      <div className="crm-cal__leyenda" aria-hidden="true">
        {ESTADOS.map((e) => (
          <span key={e.id} className="crm-cal__leyenda-item">
            <span className={`crm-cal__leyenda-dot crm-cal__item--${e.id}`} />
            {e.label}
          </span>
        ))}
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
                  <div key={p.id} className="crm-cal__item-row">
                    <button
                      className={`crm-cal__item crm-cal__item--${p.status}`}
                      draggable={editable}
                      onDragStart={editable ? () => setArrastrando({ pieceId: p.id, fechaOrigen: iso }) : undefined}
                      onDragEnd={editable ? () => { setArrastrando(null); setSobreCelda(null) } : undefined}
                      onClick={() => onSelect?.(p)}
                      title={p.title}
                      aria-label={`${labelEstado(p.status)}: ${p.clientName ? `${p.clientName}: ` : ''}${p.title}`}
                    >
                      {p.clientName ? `${p.clientName}: ` : ''}{p.title}
                    </button>
                    {editable && (
                      // Arrastrar una pieza no tiene equivalente de teclado; este input cubre
                      // ese caso sin ensuciar la grilla: queda oculto (igual que un skip-link)
                      // hasta que se le hace foco con Tab.
                      <input
                        type="date"
                        className="crm-cal__item-fecha-input"
                        value={iso}
                        onChange={(e) => reprogramar(p.id, iso, e.target.value)}
                        aria-label={`Reprogramar "${p.title}"`}
                      />
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
      <div className="crm-cal__agenda">
        {diasConItems.length === 0 && Object.values(porDia).flat().length > 0 && (
          <p className="crm-muted">No hay piezas programadas este mes.</p>
        )}
        {diasConItems.map((iso) => (
          <div key={iso} className="crm-cal__agenda-dia">
            <h3 className="crm-cal__agenda-fecha-titulo">{fechaLegible(iso)}</h3>
            {porDia[iso].map((p) => (
              <div key={p.id} className="crm-cal__agenda-item">
                <button
                  className={`crm-cal__item crm-cal__item--${p.status}`}
                  onClick={() => onSelect?.(p)}
                  title={p.title}
                  aria-label={`${labelEstado(p.status)}: ${p.clientName ? `${p.clientName}: ` : ''}${p.title}`}
                >
                  {p.clientName ? `${p.clientName}: ` : ''}{p.title}
                </button>
                {editable && (
                  <input
                    type="date"
                    className="crm-cal__agenda-fecha-input"
                    value={iso}
                    onChange={(e) => reprogramar(p.id, iso, e.target.value)}
                    aria-label={`Reprogramar "${p.title}"`}
                  />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      {Object.values(porDia).flat().length === 0 && (
        <p className="crm-muted">Todavía no hay piezas con fecha de publicación agendada.</p>
      )}
    </div>
  )
}
