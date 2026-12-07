import { useEffect, useState } from 'react'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas } from '../lib/data.js'
import FeedPreview from '../components/FeedPreview.jsx'

export default function FeedAdmin() {
  const { clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  return (
    <div className="crm-page">
      <h1>Preview del feed</h1>
      {!clientId ? (
        <p className="crm-muted">Elegí un cliente arriba para ver cómo quedaría su feed.</p>
      ) : (
        <FeedPreview piezas={piezas.filter((p) => p.clientId === clientId)} mostrarAvisoSinArchivo />
      )}
    </div>
  )
}
