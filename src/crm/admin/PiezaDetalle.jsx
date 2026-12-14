import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obtenerPieza, obtenerCliente, actualizarPieza, marcarPiezaAjustada, borrarPieza, ESTADOS, ESTADOS_RIESGOSOS, labelEstado, formatearFecha } from '../lib/data.js'
import { useNavigate } from 'react-router-dom'
import ArchivoPreview from '../components/ArchivoPreview.jsx'
import Comentarios from '../components/Comentarios.jsx'

export default function PiezaDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pieza, setPieza] = useState(null)
  const [cliente, setCliente] = useState(null)
  const [cambiandoEstado, setCambiandoEstado] = useState(false)
  const [confirmandoEstado, setConfirmandoEstado] = useState(null) // estado elegido, pendiente de confirmar
  const [borrando, setBorrando] = useState(false)
  const [confirmandoBorrar, setConfirmandoBorrar] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerPieza(id).then((p) => {
      setPieza(p)
      if (p) obtenerCliente(p.clientId).then(setCliente)
    })
  }, [id])

  if (!pieza) return <p className="crm-page">Cargando…</p>

  async function eliminar() {
    if (borrando) return
    setBorrando(true)
    setError('')
    try {
      await borrarPieza(id)
      navigate('/')
    } catch {
      setError('No se pudo borrar la pieza. Probá de nuevo.')
      setBorrando(false)
      setConfirmandoBorrar(false)
    }
  }

  async function cambiarEstado(status) {
    if (status === 'en_revision' && !pieza.archivos?.length) {
      setError('No se puede mandar a revisión sin un archivo adjunto. Agregá uno primero.')
      return
    }
    setCambiandoEstado(true)
    setError('')
    try {
      // Al salir de "cambios solicitados" hacia "en revisión" se abre una ronda
      // nueva: así el pedido de cambios original queda guardado aparte de los
      // comentarios de esta vuelta, y el cliente puede contrastarlos.
      if (pieza.status === 'cambios_solicitados' && status === 'en_revision') {
        await marcarPiezaAjustada(id)
        setPieza((p) => ({ ...p, status, ronda: (p.ronda || 1) + 1 }))
      } else {
        await actualizarPieza(id, { status })
        setPieza((p) => ({ ...p, status }))
      }
    } catch {
      setError('No se pudo cambiar el estado. Probá de nuevo.')
    } finally {
      setCambiandoEstado(false)
    }
  }

  function elegirEstado(nuevoStatus) {
    if (nuevoStatus === pieza.status) return
    if (ESTADOS_RIESGOSOS.includes(nuevoStatus) || pieza.status === 'publicado') {
      setConfirmandoEstado(nuevoStatus)
    } else {
      cambiarEstado(nuevoStatus)
    }
  }

  function confirmarEstado() {
    const nuevoStatus = confirmandoEstado
    setConfirmandoEstado(null)
    cambiarEstado(nuevoStatus)
  }

  return (
    <div className="crm-page crm-page--angosta">
      <div className="crm-page__header">
        <div>
          <h1>{pieza.title}</h1>
          <p className="crm-muted">{cliente?.name}</p>
        </div>
      </div>
      {pieza.copy && <p className="crm-copy">{pieza.copy}</p>}
      <label className="crm-estado-select">
        Estado
        <select
          value={confirmandoEstado || pieza.status}
          disabled={cambiandoEstado}
          onChange={(e) => elegirEstado(e.target.value)}
        >
          {ESTADOS.map((est) => <option key={est.id} value={est.id}>{est.label}</option>)}
        </select>
      </label>
      {confirmandoEstado && (
        <div className="crm-confirm">
          <p>¿Cambiar el estado a "{labelEstado(confirmandoEstado)}"?</p>
          <div className="crm-acciones">
            <button className="crm-btn" onClick={confirmarEstado} disabled={cambiandoEstado}>
              {cambiandoEstado ? 'Cambiando…' : 'Sí, cambiar'}
            </button>
            <button className="crm-btn crm-btn--ghost" onClick={() => setConfirmandoEstado(null)} disabled={cambiandoEstado}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {pieza.archivos?.length > 0 && (
        <div className="crm-galeria">
          {pieza.archivos.map((a, i) => <ArchivoPreview key={i} archivo={a} alt={pieza.title} />)}
        </div>
      )}
      {!pieza.archivos?.length && ['aprobado', 'programado', 'publicado'].includes(pieza.status) && (
        <p className="crm-aviso crm-aviso--alerta">⚠️ Sin archivo — no va a aparecer en el Feed.</p>
      )}
      {pieza.scheduledDates?.length > 0 && <p>📅 Se publica: {pieza.scheduledDates.map(formatearFecha).join(', ')}</p>}
      {error && <p className="crm-login__error">{error}</p>}
      <div className="crm-acciones">
        <Link className="crm-btn" to={`/piezas/${id}/editar`}>Editar</Link>
        {!confirmandoBorrar ? (
          <button className="crm-btn crm-btn--peligro" onClick={() => setConfirmandoBorrar(true)}>Borrar</button>
        ) : (
          <>
            <span className="crm-confirm__texto">¿Seguro? No se puede deshacer.</span>
            <button className="crm-btn crm-btn--peligro" onClick={eliminar} disabled={borrando}>
              {borrando ? 'Borrando…' : 'Sí, borrar'}
            </button>
            <button className="crm-btn crm-btn--ghost" onClick={() => setConfirmandoBorrar(false)} disabled={borrando}>
              Cancelar
            </button>
          </>
        )}
      </div>
      <Comentarios pieceId={id} ronda={pieza.ronda || 1} />
    </div>
  )
}
