import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas, cambiarEstadoDeVarias, ESTADOS, ESTADOS_RIESGOSOS, labelEstado } from '../lib/data.js'
import { mesDeFecha, labelMes, mesActual } from '../lib/fechas.js'
import { useDesbordaHorizontal } from '../lib/useDesbordaHorizontal.js'
import TarjetaPieza from '../components/TarjetaPieza.jsx'

export default function Piezas() {
  const { clientes, clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])
  const [mes, setMes] = useState(mesActual())
  const boardRef = useRef(null)
  // El tablero de 6 columnas no entra en la mayoría de los anchos de pantalla;
  // este degradé en los bordes (igual que el del nav en mobile) avisa que hay más
  // columnas para ese lado, y desaparece solo al llegar al final del scroll.
  const desborda = useDesbordaHorizontal(boardRef)

  const [seleccionando, setSeleccionando] = useState(false)
  const [seleccionadas, setSeleccionadas] = useState([])
  const [estadoLote, setEstadoLote] = useState('')
  const [confirmandoLote, setConfirmandoLote] = useState(false)
  const [aplicando, setAplicando] = useState(false)

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  function toggleSeleccion(id) {
    setSeleccionadas((act) => (act.includes(id) ? act.filter((x) => x !== id) : [...act, id]))
    setConfirmandoLote(false)
  }

  function cancelarSeleccion() {
    setSeleccionando(false)
    setSeleccionadas([])
    setEstadoLote('')
    setConfirmandoLote(false)
  }

  async function aplicarEstadoLote() {
    if (!estadoLote || !seleccionadas.length) return
    const piezasElegidas = piezas.filter((p) => seleccionadas.includes(p.id))
    const esRiesgoso = piezasElegidas.some((p) =>
      p.status !== estadoLote && (ESTADOS_RIESGOSOS.includes(estadoLote) || p.status === 'publicado'))
    if (esRiesgoso && !confirmandoLote) {
      setConfirmandoLote(true)
      return
    }
    setAplicando(true)
    try {
      await cambiarEstadoDeVarias(seleccionadas, estadoLote)
      cancelarSeleccion()
    } finally {
      setAplicando(false)
    }
  }

  const nombreCliente = (id) => clientes.find((c) => c.id === id)?.name || '—'
  const mesesDisponibles = useMemo(() => {
    const set = new Set([mesActual()])
    for (const p of piezas) for (const f of p.scheduledDates || []) set.add(mesDeFecha(f))
    return [...set].sort()
  }, [piezas])
  const porCliente = clientId ? piezas.filter((p) => p.clientId === clientId) : piezas
  // Una pieza sin fecha todavía no tiene mes al que pertenecer: no la escondemos
  // detrás del filtro, porque no es "de otro mes", es que todavía no se programó.
  const visibles = mes
    ? porCliente.filter((p) => !p.scheduledDates?.length || p.scheduledDates.some((f) => mesDeFecha(f) === mes))
    : porCliente

  return (
    <div className="crm-page">
      <div className="crm-page__header">
        <h1>Piezas</h1>
        <select className="crm-mes-select" value={mes} onChange={(e) => setMes(e.target.value)}>
          <option value="">Todos los meses</option>
          {mesesDisponibles.map((m) => <option key={m} value={m}>{labelMes(m)}</option>)}
        </select>
        {seleccionando ? (
          <button type="button" className="crm-btn crm-btn--ghost" onClick={cancelarSeleccion}>Cancelar selección</button>
        ) : (
          <button type="button" className="crm-btn crm-btn--ghost" onClick={() => setSeleccionando(true)}>Seleccionar varias</button>
        )}
        <Link className="crm-btn" to="piezas/nueva">+ Nueva pieza</Link>
      </div>
      {seleccionando && (
        <div className="crm-lote">
          <span>{seleccionadas.length} seleccionada{seleccionadas.length === 1 ? '' : 's'}</span>
          <select
            value={estadoLote}
            onChange={(e) => { setEstadoLote(e.target.value); setConfirmandoLote(false) }}
            disabled={confirmandoLote}
          >
            <option value="" disabled>Cambiar estado a…</option>
            {ESTADOS.map((est) => <option key={est.id} value={est.id}>{est.label}</option>)}
          </select>
          <button
            type="button" className="crm-btn"
            disabled={!estadoLote || !seleccionadas.length || aplicando}
            onClick={aplicarEstadoLote}
          >
            {aplicando ? 'Aplicando…' : confirmandoLote ? 'Sí, aplicar' : 'Aplicar'}
          </button>
          {confirmandoLote && (
            <button type="button" className="crm-btn crm-btn--ghost" onClick={() => setConfirmandoLote(false)} disabled={aplicando}>
              Cancelar
            </button>
          )}
        </div>
      )}
      {confirmandoLote && (
        <p className="crm-lote__aviso">
          ¿Cambiar {seleccionadas.length} pieza{seleccionadas.length === 1 ? '' : 's'} a "{labelEstado(estadoLote)}"?
          {' '}{piezas.filter((p) => seleccionadas.includes(p.id) && !p.archivos?.length).length > 0 &&
            `${piezas.filter((p) => seleccionadas.includes(p.id) && !p.archivos?.length).length} no tienen archivo adjunto.`}
        </p>
      )}
      <div
        className={`crm-board${desborda.izquierda ? ' crm-board--desborda-izq' : ''}${desborda.derecha ? ' crm-board--desborda-der' : ''}`}
        ref={boardRef}
      >
        {ESTADOS.map((estado) => (
          <div key={estado.id} className="crm-board__col">
            <h2>
              <span className={`crm-badge crm-badge--${estado.id}`}>{estado.label}</span>
              <span className="crm-muted">({visibles.filter((p) => p.status === estado.id).length})</span>
            </h2>
            {visibles.filter((p) => p.status === estado.id).map((p) => (
              <TarjetaPieza
                key={p.id} pieza={p} href={`piezas/${p.id}`}
                subtitulo={nombreCliente(p.clientId)} mostrarAlerta
                seleccionable={seleccionando}
                seleccionada={seleccionadas.includes(p.id)}
                onToggleSeleccion={toggleSeleccion}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
