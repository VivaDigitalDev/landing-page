import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { obtenerPieza } from '../lib/data.js'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ArchivoPreview from '../components/ArchivoPreview.jsx'
import Comentarios from '../components/Comentarios.jsx'

export default function PiezaDetalleCliente() {
  const { id } = useParams()
  const [pieza, setPieza] = useState(null)

  useEffect(() => { obtenerPieza(id).then(setPieza) }, [id])

  if (!pieza) return <p className="crm-page">Cargando…</p>

  return (
    <div className="crm-page crm-page--angosta">
      <div className="crm-page__header">
        <h1>{pieza.title}</h1>
        <EstadoBadge estado={pieza.status} />
      </div>
      {pieza.copy && <p className="crm-copy">{pieza.copy}</p>}
      {pieza.archivos?.length > 0 && (
        <div className="crm-galeria">
          {pieza.archivos.map((a, i) => <ArchivoPreview key={i} archivo={a} alt={pieza.title} />)}
        </div>
      )}
      {pieza.scheduledDates?.length > 0 && <p>📅 Se publica: {pieza.scheduledDates.join(', ')}</p>}
      {pieza.status === 'en_revision' && (
        <p className="crm-aviso">Esta pieza está en revisión: dejá tus comentarios abajo para que se ajuste.</p>
      )}
      <Comentarios pieceId={id} />
    </div>
  )
}
