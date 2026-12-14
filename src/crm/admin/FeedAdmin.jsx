import { useEffect, useState } from 'react'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas } from '../lib/data.js'
import FeedPreview from '../components/FeedPreview.jsx'

export default function FeedAdmin() {
  const { clientes, clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  const nombreCliente = clientes.find((c) => c.id === clientId)?.name

  return (
    <div className="crm-page">
      <h1>Preview del feed</h1>
      {!clientId ? (
        <p className="crm-muted">Elegí un cliente arriba para ver cómo quedaría su feed.</p>
      ) : (
        <FeedPreview
          piezas={piezas.filter((p) => p.clientId === clientId)}
          mostrarAvisoSinArchivo
          clienteNombre={nombreCliente}
          editable
        />
      )}
    </div>
  )
}
