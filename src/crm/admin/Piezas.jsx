import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas, ESTADOS } from '../lib/data.js'
import { mesDeFecha, labelMes, mesActual } from '../lib/fechas.js'

export default function Piezas() {
  const { clientes, clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])
  const [mes, setMes] = useState(mesActual())

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  const nombreCliente = (id) => clientes.find((c) => c.id === id)?.name || '—'
  const mesesDisponibles = useMemo(() => {
    const set = new Set([mesActual()])
    for (const p of piezas) for (const f of p.scheduledDates || []) set.add(mesDeFecha(f))
    return [...set].sort()
  }, [piezas])
  const porCliente = clientId ? piezas.filter((p) => p.clientId === clientId) : piezas
  const visibles = mes ? porCliente.filter((p) => (p.scheduledDates || []).some((f) => mesDeFecha(f) === mes)) : porCliente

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
      <div className="crm-board">
        {ESTADOS.map((estado) => (
          <div key={estado.id} className="crm-board__col">
            <h2>{estado.label} <span className="crm-muted">({visibles.filter((p) => p.status === estado.id).length})</span></h2>
            {visibles.filter((p) => p.status === estado.id).map((p) => (
              <Link key={p.id} to={`piezas/${p.id}`} className="crm-card">
                <strong>{p.title}</strong>
                <span className="crm-muted">{nombreCliente(p.clientId)}</span>
                {p.scheduledDates?.length > 0 && (
                  <span className="crm-card__fecha">
                    {p.scheduledDates[0]}{p.scheduledDates.length > 1 ? ` (+${p.scheduledDates.length - 1})` : ''}
                  </span>
                )}
                {!p.archivos?.length && ['aprobado', 'programado', 'publicado'].includes(p.status) && (
                  <span className="crm-card__alerta">⚠️ Sin archivo</span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
