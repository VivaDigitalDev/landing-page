import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { obtenerPieza, responderComoCliente } from '../lib/data.js'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ArchivoPreview from '../components/ArchivoPreview.jsx'
import Comentarios from '../components/Comentarios.jsx'

export default function PiezaDetalleCliente() {
  const { id } = useParams()
  const [pieza, setPieza] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { obtenerPieza(id).then(setPieza) }, [id])

  if (!pieza) return <p className="crm-page">Cargando…</p>

  async function responder(status) {
    setEnviando(true)
    setError('')
    try {
      await responderComoCliente(id, status)
      setPieza((p) => ({ ...p, status }))
    } catch {
      setError('No se pudo enviar la respuesta. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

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
        <>
          <p className="crm-aviso">¿Te gusta esta pieza así como está, o necesitás que ajustemos algo? Dejá tus comentarios abajo si hace falta.</p>
          <div className="crm-acciones">
            <button className="crm-btn" disabled={enviando} onClick={() => responder('aprobado')}>✓ Aprobar esta pieza</button>
            <button className="crm-btn crm-btn--ghost" disabled={enviando} onClick={() => responder('cambios_solicitados')}>Pedir cambios</button>
          </div>
          {error && <p className="crm-login__error">{error}</p>}
        </>
      )}
      {pieza.status === 'cambios_solicitados' && (
        <p className="crm-aviso">Le pediste cambios a esta pieza. Contanos qué ajustar en los comentarios de abajo.</p>
      )}
      <Comentarios pieceId={id} />
    </div>
  )
}
