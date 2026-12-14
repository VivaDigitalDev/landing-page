import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas, ESTADOS } from '../lib/data.js'
import { mesDeFecha, labelMes, mesActual } from '../lib/fechas.js'
import { useDesbordaHorizontal } from '../lib/useDesbordaHorizontal.js'
import TarjetaPieza from '../components/TarjetaPieza.jsx'

export default function Piezas() {
  const { clientes, clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])
  const [mes, setMes] = useState(mesActual())
  const boardRef = useRef(null)
  // El tablero de 6 columnas no entra en la mayoría de los anchos de pantalla;
  // este degradé en el borde (igual que el del nav en mobile) avisa que hay más
  // columnas para el lado, y desaparece solo al llegar al final del scroll.
  const desbordaDerecha = useDesbordaHorizontal(boardRef)

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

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
        <Link className="crm-btn" to="piezas/nueva">+ Nueva pieza</Link>
      </div>
      <div className={`crm-board${desbordaDerecha ? ' crm-board--desborda' : ''}`} ref={boardRef}>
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
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
