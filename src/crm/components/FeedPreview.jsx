import { useState } from 'react'
import ArchivoPreview from './ArchivoPreview.jsx'
import Lightbox from './Lightbox.jsx'
import { destinoDePieza, actualizarPieza, formatearFecha } from '../lib/data.js'
import { vistaDeArchivo } from '../lib/drive.js'

// Simula cómo quedaría el feed de Instagram: grilla de 3 columnas con las piezas
// en revisión en adelante (ya se puede juzgar cómo queda, aunque el cliente todavía
// no la haya aprobado), ordenadas por fecha de publicación (las más nuevas arriba).
// Solo piezas marcadas para "Feed": las de Historia no quedan en esta grilla permanente.
// mostrarAvisoSinArchivo: solo en la vista de admin, avisa cuántas piezas no tienen
// archivo y por eso no aparecen acá (para el cliente sería ruido, no una acción suya).
// editable: permite arrastrar una pieza sobre otra para intercambiar su fecha de
// publicación (y con eso su lugar en la grilla); solo en la vista del admin.
export default function FeedPreview({ piezas, mostrarAvisoSinArchivo = false, clienteNombre, editable = false }) {
  const [arrastrando, setArrastrando] = useState(null) // pieceId
  const [sobreCelda, setSobreCelda] = useState(null) // pieceId
  const [confirmando, setConfirmando] = useState(null) // { origen, destino }
  const [intercambiando, setIntercambiando] = useState(false)
  const [error, setError] = useState('')
  const [viendo, setViendo] = useState(null) // { pieza, indice } — carrusel abierto en el visor

  const enRevisionOMas = piezas
    .filter((p) => ['en_revision', 'aprobado', 'programado', 'publicado'].includes(p.status))
    .filter((p) => destinoDePieza(p).includes('feed'))
  const visibles = enRevisionOMas
    .filter((p) => p.archivos?.[0])
    .sort((a, b) => (b.scheduledDates?.[0] || '').localeCompare(a.scheduledDates?.[0] || ''))
  const sinArchivo = enRevisionOMas.length - visibles.length

  function soltarEnPieza(destino) {
    const origenId = arrastrando
    setArrastrando(null)
    setSobreCelda(null)
    if (!origenId || origenId === destino.id) return
    const origen = visibles.find((p) => p.id === origenId)
    if (origen) setConfirmando({ origen, destino })
  }

  async function confirmarIntercambio() {
    const { origen, destino } = confirmando
    setIntercambiando(true)
    setError('')
    try {
      await Promise.all([
        actualizarPieza(origen.id, { scheduledDates: destino.scheduledDates }),
        actualizarPieza(destino.id, { scheduledDates: origen.scheduledDates }),
      ])
      setConfirmando(null)
    } catch {
      setError('No se pudo intercambiar la fecha. Probá de nuevo.')
    } finally {
      setIntercambiando(false)
    }
  }

  return (
    <div className="crm-feed-wrap">
      {mostrarAvisoSinArchivo && sinArchivo > 0 && (
        <p className="crm-aviso crm-aviso--alerta">
          ⚠️ {sinArchivo} {sinArchivo === 1 ? 'pieza no tiene' : 'piezas no tienen'} archivo y por eso no aparecen abajo.
        </p>
      )}
      {confirmando && (
        <div className="crm-confirm">
          <p>
            ¿Intercambiar la fecha de publicación de "{confirmando.origen.title}"
            ({formatearFecha(confirmando.origen.scheduledDates[0])}) con la de "{confirmando.destino.title}"
            ({formatearFecha(confirmando.destino.scheduledDates[0])})?
          </p>
          <div className="crm-acciones">
            <button className="crm-btn" onClick={confirmarIntercambio} disabled={intercambiando}>
              {intercambiando ? 'Intercambiando…' : 'Sí, intercambiar'}
            </button>
            <button className="crm-btn crm-btn--ghost" onClick={() => setConfirmando(null)} disabled={intercambiando}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {error && <p className="crm-login__error">{error}</p>}
      {clienteNombre && (
        <div className="crm-feed__header">
          <span className="crm-feed__avatar">{clienteNombre.charAt(0).toUpperCase()}</span>
          <strong>{clienteNombre}</strong>
        </div>
      )}
      {visibles.length === 0 ? (
        <p className="crm-muted">Todavía no hay piezas en revisión o aprobadas con imagen para previsualizar el feed.</p>
      ) : (
        <div className="crm-feed">
          {visibles.map((p) => (
            <div
              key={p.id}
              className={`crm-feed__celda${editable && sobreCelda === p.id ? ' crm-feed__celda--sobre' : ''}${editable && arrastrando === p.id ? ' crm-feed__celda--arrastrando' : ''}`}
              title={p.title}
              draggable={editable}
              onDragStart={editable ? () => setArrastrando(p.id) : undefined}
              onDragEnd={editable ? () => { setArrastrando(null); setSobreCelda(null) } : undefined}
              onDragOver={editable ? (e) => { e.preventDefault(); setSobreCelda(p.id) } : undefined}
              onDragLeave={editable ? () => setSobreCelda((s) => (s === p.id ? null : s)) : undefined}
              onDrop={editable ? (e) => { e.preventDefault(); soltarEnPieza(p) } : undefined}
              // Captura el clic antes de que llegue al botón propio de ArchivoPreview
              // (que abriría su propio visor de una sola imagen): acá siempre se
              // abre el visor del feed, que recorre todos los archivos de a uno
              // si la pieza es un carrusel.
              onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); setViendo({ pieza: p, indice: 0 }) }}
            >
              <ArchivoPreview archivo={p.archivos[0]} alt={p.title} />
              {p.archivos.length > 1 && (
                <span className="crm-feed__carrusel" title={`Carrusel de ${p.archivos.length}`}>⧉ {p.archivos.length}</span>
              )}
              {p.status === 'publicado' && <span className="crm-feed__publicado">Publicado</span>}
            </div>
          ))}
        </div>
      )}
      {viendo && (() => {
        const archivos = viendo.pieza.archivos
        const { miniatura, embedUrl, href } = vistaDeArchivo(archivos[viendo.indice])
        return (
          <Lightbox
            src={miniatura}
            alt={viendo.pieza.title}
            embedUrl={embedUrl}
            href={href}
            total={archivos.length}
            indice={viendo.indice}
            onAnterior={() => setViendo((v) => ({ ...v, indice: (v.indice - 1 + archivos.length) % archivos.length }))}
            onSiguiente={() => setViendo((v) => ({ ...v, indice: (v.indice + 1) % archivos.length }))}
            onClose={() => setViendo(null)}
          />
        )
      })()}
    </div>
  )
}
