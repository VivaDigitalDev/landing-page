import { useEffect, useMemo, useRef, useState } from 'react'
import { useClienteContext } from './ClienteShell.jsx'
import { escucharPiezasDeCliente, ESTADOS } from '../lib/data.js'
import { mesDeFecha, labelMes, mesActual } from '../lib/fechas.js'
import { useDesbordaHorizontal } from '../lib/useDesbordaHorizontal.js'
import TarjetaPieza from '../components/TarjetaPieza.jsx'

export default function MisPiezas() {
  const { clientId } = useClienteContext()
  const [piezas, setPiezas] = useState([])
  const [mes, setMes] = useState(mesActual())
  const boardRef = useRef(null)
  const desborda = useDesbordaHorizontal(boardRef)

  useEffect(() => escucharPiezasDeCliente(clientId, setPiezas), [clientId])

  const mesesDisponibles = useMemo(() => {
    const set = new Set([mesActual()])
    for (const p of piezas) for (const f of p.scheduledDates || []) set.add(mesDeFecha(f))
    return [...set].sort()
  }, [piezas])
  // Una pieza sin fecha todavía no tiene mes al que pertenecer: no la escondemos
  // detrás del filtro, porque no es "de otro mes", es que todavía no se programó.
  const visibles = mes
    ? piezas.filter((p) => !p.scheduledDates?.length || p.scheduledDates.some((f) => mesDeFecha(f) === mes))
    : piezas

  return (
    <div className="crm-page">
      <div className="crm-page__header">
        <h1>Mis piezas</h1>
        <select className="crm-mes-select" value={mes} onChange={(e) => setMes(e.target.value)}>
          <option value="">Todos los meses</option>
          {mesesDisponibles.map((m) => <option key={m} value={m}>{labelMes(m)}</option>)}
        </select>
      </div>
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
              <TarjetaPieza key={p.id} pieza={p} href={`piezas/${p.id}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
