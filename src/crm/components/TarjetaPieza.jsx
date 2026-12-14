import { useState } from 'react'
import { Link } from 'react-router-dom'
import { miniaturaDeDrive } from '../lib/drive.js'

// Tarjeta del tablero (admin y cliente). Si la miniatura no carga (link
// revocado, archivo borrado), cae a "sin miniatura" en vez de mostrar el
// ícono roto nativo del navegador.
export default function TarjetaPieza({ pieza: p, href, subtitulo, mostrarAlerta = false }) {
  const [rota, setRota] = useState(false)
  const miniatura = !rota && (miniaturaDeDrive(p.archivos?.[0]?.url) || p.archivos?.[0]?.miniatura)

  return (
    <Link to={href} className="crm-card">
      {miniatura && (
        <div className="crm-card__thumb">
          <img src={miniatura} alt="" loading="lazy" onError={() => setRota(true)} />
        </div>
      )}
      <strong>{p.title}</strong>
      {subtitulo && <span className="crm-muted">{subtitulo}</span>}
      {p.scheduledDates?.length > 0 && (
        <span className="crm-card__fecha">
          {p.scheduledDates[0]}{p.scheduledDates.length > 1 ? ` (+${p.scheduledDates.length - 1})` : ''}
        </span>
      )}
      {mostrarAlerta && !p.archivos?.length && ['aprobado', 'programado', 'publicado'].includes(p.status) && (
        <span className="crm-card__alerta">⚠️ Sin archivo</span>
      )}
    </Link>
  )
}
