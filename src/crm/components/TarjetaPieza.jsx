import { Link } from 'react-router-dom'
import { formatearFecha } from '../lib/data.js'
import ArchivoPreview from './ArchivoPreview.jsx'

// Tarjeta del tablero (admin y cliente). La miniatura (hermana del link, no
// hija: un botón de ArchivoPreview anidado dentro de un <a> queda roto, mismo
// problema que ya pasó con el checkbox) usa el mismo ArchivoPreview que el
// detalle de la pieza: para un archivo de Drive muestra la imagen real: para
// uno del NAS, el mismo visor embebido con un clic, sin entrar a la pieza.
export default function TarjetaPieza({
  pieza: p, href, subtitulo, mostrarAlerta = false,
  seleccionable = false, seleccionada = false, onToggleSeleccion,
}) {
  return (
    <div className={`crm-card${seleccionada ? ' crm-card--seleccionada' : ''}${seleccionable ? ' crm-card--seleccionable' : ''}`}>
      {seleccionable && (
        // La zona de clic (44x44, el piso táctil del resto del CRM) es más grande
        // que el checkbox visible (20x20): sin esto, un clic apenas desviado caía
        // en el <Link> de atrás, navegaba a la pieza y borraba la selección en
        // lote entera sin aviso. El <label> reenvía el clic de toda la zona al
        // checkbox (comportamiento nativo), así que ningún punto de esa zona
        // llega nunca al link de abajo.
        <label className="crm-card__check-zona">
          <input
            type="checkbox"
            className="crm-card__check"
            checked={seleccionada}
            onChange={() => onToggleSeleccion?.(p.id)}
            aria-label={`Seleccionar "${p.title}"`}
          />
        </label>
      )}
      {p.archivos?.[0] && (
        <div className="crm-card__thumb">
          <ArchivoPreview archivo={p.archivos[0]} alt={p.title} />
        </div>
      )}
      <Link to={href} className="crm-card__link">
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
