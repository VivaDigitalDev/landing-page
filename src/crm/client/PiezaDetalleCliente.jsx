import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { obtenerPieza, responderComoCliente, crearComentario } from '../lib/data.js'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ArchivoPreview from '../components/ArchivoPreview.jsx'
import Comentarios from '../components/Comentarios.jsx'

export default function PiezaDetalleCliente() {
  const { id } = useParams()
  const { user, perfil } = useAuth()
  const [pieza, setPieza] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { obtenerPieza(id).then(setPieza) }, [id])

  if (!pieza) return <p className="crm-page">Cargando…</p>

  async function aprobar() {
    if (!confirm('¿Aprobar esta pieza? Una vez aprobada no vas a poder pedir cambios desde acá.')) return
    setEnviando(true)
    setError('')
    try {
      await responderComoCliente(id, 'aprobado')
      setPieza((p) => ({ ...p, status: 'aprobado' }))
    } catch {
      setError('No se pudo enviar la respuesta. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  async function pedirCambios() {
    const motivo = prompt('¿Qué querés que ajustemos?')
    if (!motivo || !motivo.trim()) return
    setEnviando(true)
    setError('')
    try {
      await crearComentario({
        pieceId: id,
        authorUid: user.uid,
        authorName: perfil?.name || user.email,
        authorRole: 'client',
        text: motivo.trim(),
      })
      await responderComoCliente(id, 'cambios_solicitados')
      setPieza((p) => ({ ...p, status: 'cambios_solicitados' }))
    } catch {
      setError('No se pudo enviar el pedido de cambios. Probá de nuevo.')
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
        pieza.archivos?.length ? (
          <>
            <p className="crm-aviso">¿Te gusta esta pieza así como está, o necesitás que ajustemos algo? Dejá tus comentarios abajo si hace falta.</p>
            <div className="crm-acciones">
              <button className="crm-btn" disabled={enviando} onClick={aprobar}>✓ Aprobar esta pieza</button>
              <button className="crm-btn crm-btn--ghost" disabled={enviando} onClick={pedirCambios}>Pedir cambios</button>
            </div>
            {error && <p className="crm-login__error">{error}</p>}
          </>
        ) : (
          <p className="crm-aviso crm-aviso--alerta">Todavía no subimos ningún archivo para esta pieza. Escribinos en los comentarios si esperabas verlo ya.</p>
        )
      )}
      {pieza.status === 'cambios_solicitados' && (
        <p className="crm-aviso">Le pediste cambios a esta pieza. Contanos qué ajustar en los comentarios de abajo.</p>
      )}
      <Comentarios pieceId={id} />
    </div>
  )
}
