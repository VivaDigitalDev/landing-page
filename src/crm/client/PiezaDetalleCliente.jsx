import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { obtenerPieza, responderComoCliente, crearComentario, formatearFecha } from '../lib/data.js'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ArchivoPreview from '../components/ArchivoPreview.jsx'
import Comentarios from '../components/Comentarios.jsx'

export default function PiezaDetalleCliente() {
  const { id } = useParams()
  const { user, perfil } = useAuth()
  const [pieza, setPieza] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [confirmando, setConfirmando] = useState(null) // null | 'aprobar' | 'cambios'
  const [motivo, setMotivo] = useState('')

  useEffect(() => { obtenerPieza(id).then(setPieza) }, [id])

  if (!pieza) return <p className="crm-page">Cargando…</p>

  async function confirmarAprobar() {
    setEnviando(true)
    setError('')
    try {
      await responderComoCliente(id, 'aprobado')
      setPieza((p) => ({ ...p, status: 'aprobado' }))
      setConfirmando(null)
    } catch {
      setError('No se pudo enviar la respuesta. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  async function enviarPedidoCambios() {
    if (!motivo.trim()) return
    setEnviando(true)
    setError('')
    try {
      await crearComentario({
        pieceId: id,
        authorUid: user.uid,
        authorName: perfil?.name || user.email,
        authorRole: 'client',
        text: motivo.trim(),
        ronda: pieza.ronda || 1,
      })
      await responderComoCliente(id, 'cambios_solicitados')
      setPieza((p) => ({ ...p, status: 'cambios_solicitados' }))
      setConfirmando(null)
      setMotivo('')
    } catch {
      setError('No se pudo enviar el pedido de cambios. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  function cancelarConfirmacion() {
    setConfirmando(null)
    setMotivo('')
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
      {pieza.scheduledDates?.length > 0 && <p>📅 Se publica: {pieza.scheduledDates.map(formatearFecha).join(', ')}</p>}
      {pieza.status === 'en_revision' && (
        pieza.archivos?.length ? (
          <>
            <p className="crm-aviso">¿Te gusta esta pieza así como está, o necesitás que ajustemos algo? Dejá tus comentarios abajo si hace falta.</p>
            {confirmando === 'aprobar' && (
              <div className="crm-confirm">
                <p>¿Aprobar esta pieza? Una vez aprobada no vas a poder pedir cambios desde acá.</p>
                <div className="crm-acciones">
                  <button className="crm-btn" onClick={confirmarAprobar} disabled={enviando}>
                    {enviando ? 'Aprobando…' : 'Sí, aprobar'}
                  </button>
                  <button className="crm-btn crm-btn--ghost" onClick={cancelarConfirmacion} disabled={enviando}>Cancelar</button>
                </div>
              </div>
            )}
            {confirmando === 'cambios' && (
              <div className="crm-confirm">
                <label className="crm-confirm__campo">
                  ¿Qué querés que ajustemos?
                  <textarea
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    rows={3}
                    placeholder="Contanos qué cambiar…"
                  />
                </label>
                <div className="crm-acciones">
                  <button className="crm-btn" onClick={enviarPedidoCambios} disabled={enviando || !motivo.trim()}>
                    {enviando ? 'Enviando…' : 'Enviar pedido de cambios'}
                  </button>
                  <button className="crm-btn crm-btn--ghost" onClick={cancelarConfirmacion} disabled={enviando}>Cancelar</button>
                </div>
              </div>
            )}
            {!confirmando && (
              <div className="crm-acciones">
                <button className="crm-btn" disabled={enviando} onClick={() => setConfirmando('aprobar')}>✓ Aprobar esta pieza</button>
                <button className="crm-btn crm-btn--ghost" disabled={enviando} onClick={() => setConfirmando('cambios')}>Pedir cambios</button>
              </div>
            )}
            {error && <p className="crm-login__error">{error}</p>}
          </>
        ) : (
          <p className="crm-aviso crm-aviso--alerta">Todavía no subimos ningún archivo para esta pieza. Escribinos en los comentarios si esperabas verlo ya.</p>
        )
      )}
      {pieza.status === 'cambios_solicitados' && (
        <p className="crm-aviso">Le pediste cambios a esta pieza. Contanos qué ajustar en los comentarios de abajo.</p>
      )}
      <Comentarios pieceId={id} ronda={pieza.ronda || 1} />
    </div>
  )
}
