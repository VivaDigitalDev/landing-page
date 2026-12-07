import ArchivoPreview from './ArchivoPreview.jsx'

// Simula cómo quedaría el feed de Instagram: grilla de 3 columnas con las piezas
// aprobadas/programadas/publicadas, ordenadas por fecha de publicación (las más nuevas arriba).
export default function FeedPreview({ piezas, onSelect }) {
  const visibles = piezas
    .filter((p) => ['aprobado', 'programado', 'publicado'].includes(p.status) && p.archivos?.[0])
    .sort((a, b) => (b.scheduledDates?.[0] || '').localeCompare(a.scheduledDates?.[0] || ''))

  if (visibles.length === 0) {
    return <p className="crm-muted">Todavía no hay piezas aprobadas con imagen para previsualizar el feed.</p>
  }

  return (
    <div className="crm-feed">
      {visibles.map((p) => (
        <button key={p.id} className="crm-feed__celda" onClick={() => onSelect?.(p)} title={p.title}>
          <ArchivoPreview archivo={p.archivos[0]} alt={p.title} />
          {p.status === 'publicado' && <span className="crm-feed__publicado">Publicado</span>}
        </button>
      ))}
    </div>
  )
}
