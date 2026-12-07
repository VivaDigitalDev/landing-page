import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas } from '../lib/data.js'
import FeedPreview from '../components/FeedPreview.jsx'

export default function FeedAdmin() {
  const { clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])
  const navigate = useNavigate()

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  return (
    <div className="crm-page">
      <h1>Preview del feed</h1>
      {!clientId ? (
        <p className="crm-muted">Elegí un cliente arriba para ver cómo quedaría su feed.</p>
      ) : (
        <FeedPreview
          piezas={piezas.filter((p) => p.clientId === clientId)}
          onSelect={(p) => navigate(`/piezas/${p.id}`)}
          mostrarAvisoSinArchivo
        />
      )}
    </div>
  )
}
