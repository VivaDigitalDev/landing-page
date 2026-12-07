import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClienteContext } from './ClienteShell.jsx'
import { escucharPiezasDeCliente, ESTADOS } from '../lib/data.js'

export default function MisPiezas() {
  const { clientId } = useClienteContext()
  const [piezas, setPiezas] = useState([])

  useEffect(() => escucharPiezasDeCliente(clientId, setPiezas), [clientId])

  return (
    <div className="crm-page">
      <h1>Mis piezas</h1>
      <div className="crm-board">
        {ESTADOS.map((estado) => (
          <div key={estado.id} className="crm-board__col">
            <h2>{estado.label} <span className="crm-muted">({piezas.filter((p) => p.status === estado.id).length})</span></h2>
            {piezas.filter((p) => p.status === estado.id).map((p) => (
              <Link key={p.id} to={`piezas/${p.id}`} className="crm-card">
                <strong>{p.title}</strong>
                {p.scheduledDates?.length > 0 && (
                  <span className="crm-card__fecha">
                    {p.scheduledDates[0]}{p.scheduledDates.length > 1 ? ` (+${p.scheduledDates.length - 1})` : ''}
                  </span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
