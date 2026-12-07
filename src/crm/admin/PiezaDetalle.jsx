import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obtenerPieza, obtenerCliente, borrarPieza } from '../lib/data.js'
import { useNavigate } from 'react-router-dom'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ArchivoPreview from '../components/ArchivoPreview.jsx'
import Comentarios from '../components/Comentarios.jsx'

export default function PiezaDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pieza, setPieza] = useState(null)
  const [cliente, setCliente] = useState(null)

  useEffect(() => {
    obtenerPieza(id).then((p) => {
      setPieza(p)
      if (p) obtenerCliente(p.clientId).then(setCliente)
    })
  }, [id])

  if (!pieza) return <p className="crm-page">Cargando…</p>

  async function eliminar() {
    if (!confirm('¿Borrar esta pieza? No se puede deshacer.')) return
    await borrarPieza(id)
    navigate('/')
  }

  return (
    <div className="crm-page crm-page--angosta">
      <div className="crm-page__header">
        <div>
          <h1>{pieza.title}</h1>
          <p className="crm-muted">{cliente?.name}</p>
        </div>
        <EstadoBadge estado={pieza.status} />
      </div>
      {pieza.copy && <p className="crm-copy">{pieza.copy}</p>}
      {pieza.archivos?.length > 0 && (
        <div className="crm-galeria">
          {pieza.archivos.map((a, i) => <ArchivoPreview key={i} archivo={a} alt={pieza.title} />)}
        </div>
      )}
      {!pieza.archivos?.length && ['aprobado', 'programado', 'publicado'].includes(pieza.status) && (
        <p className="crm-aviso crm-aviso--alerta">⚠️ Sin archivo — no va a aparecer en el Feed.</p>
      )}
      {pieza.scheduledDates?.length > 0 && <p>📅 Se publica: {pieza.scheduledDates.join(', ')}</p>}
      <div className="crm-acciones">
        <Link className="crm-btn" to={`/piezas/${id}/editar`}>Editar</Link>
        <button className="crm-btn crm-btn--peligro" onClick={eliminar}>Borrar</button>
      </div>
      <Comentarios pieceId={id} />
    </div>
  )
}
