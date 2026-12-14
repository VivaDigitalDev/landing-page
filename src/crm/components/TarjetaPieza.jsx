import { useState } from 'react'
import { Link } from 'react-router-dom'
import { miniaturaDeDrive } from '../lib/drive.js'
import { formatearFecha } from '../lib/data.js'

// Tarjeta del tablero (admin y cliente). Si la miniatura no carga (link
// revocado, archivo borrado), cae a "sin miniatura" en vez de mostrar el
// ícono roto nativo del navegador.
export default function TarjetaPieza({
  pieza: p, href, subtitulo, mostrarAlerta = false,
  seleccionable = false, seleccionada = false, onToggleSeleccion,
}) {
  const [rota, setRota] = useState(false)
  const miniatura = !rota && (miniaturaDeDrive(p.archivos?.[0]?.url) || p.archivos?.[0]?.miniatura)

  return (
    <div className={`crm-card${seleccionada ? ' crm-card--seleccionada' : ''}${seleccionable ? ' crm-card--seleccionable' : ''}`}>
      {seleccionable && (
        // Hermano del link, no hijo: un checkbox controlado anidado dentro de un <a>
        // (con preventDefault para no navegar) queda desincronizado del DOM en React.
        <input
          type="checkbox"
          className="crm-card__check"
          checked={seleccionada}
          onChange={() => onToggleSeleccion?.(p.id)}
          aria-label={`Seleccionar "${p.title}"`}
        />
      )}
      <Link to={href} className="crm-card__link">
        {miniatura && (
          <div className="crm-card__thumb">
            <img src={miniatura} alt="" loading="lazy" onError={() => setRota(true)} />
          </div>
        )}
        <strong>{p.title}</strong>
        {subtitulo && <span className="crm-muted">{subtitulo}</span>}
        {p.scheduledDates?.length > 0 && (
          <span className="crm-card__fecha">
            {formatearFecha(p.scheduledDates[0])}{p.scheduledDates.length > 1 ? ` (+${p.scheduledDates.length - 1})` : ''}
          </span>
        )}
        {mostrarAlerta && !p.archivos?.length && ['aprobado', 'programado', 'publicado'].includes(p.status) && (
          <span className="crm-card__alerta">⚠️ Sin archivo</span>
        )}
      </Link>
    </div>
  )
}
