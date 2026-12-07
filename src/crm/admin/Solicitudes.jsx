import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasSolicitudes } from '../lib/data.js'

export default function Solicitudes() {
  const { clientes, clientId } = useAdminContext()
  const [solicitudes, setSolicitudes] = useState([])

  useEffect(() => escucharTodasLasSolicitudes(setSolicitudes), [])

  const nombreCliente = (id) => clientes.find((c) => c.id === id)?.name || '—'
  const visibles = (clientId ? solicitudes.filter((s) => s.clientId === clientId) : solicitudes)

  return (
    <div className="crm-page">
      <h1>Solicitudes de los clientes</h1>
      {visibles.length === 0 && <p className="crm-muted">No hay solicitudes todavía.</p>}
      <ul className="crm-lista">
        {visibles.map((s) => (
          <li key={s.id} className="crm-lista__item">
            <div>
              <strong>{nombreCliente(s.clientId)}</strong>
              {s.mesObjetivo && <span className="crm-muted"> · para {s.mesObjetivo}</span>}
              <p>{s.texto}</p>
            </div>
            {s.status === 'pendiente' ? (
              <Link
                className="crm-btn"
                to={`/piezas/nueva?clientId=${s.clientId}&title=${encodeURIComponent(s.texto.slice(0, 60))}&requestId=${s.id}`}
              >
                Convertir en pieza
              </Link>
            ) : (
              <span className="crm-badge">{s.status === 'en_proceso' ? 'En proceso' : 'Resuelta'}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
