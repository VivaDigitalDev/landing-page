import ArchivoPreview from './ArchivoPreview.jsx'

// Simula cómo quedaría el feed de Instagram: grilla de 3 columnas con las piezas
// aprobadas/programadas/publicadas, ordenadas por fecha de publicación (las más nuevas arriba).
// mostrarAvisoSinArchivo: solo en la vista de admin, avisa cuántas piezas aprobadas+ no
// tienen archivo y por eso no aparecen acá (para el cliente sería ruido, no una acción suya).
export default function FeedPreview({ piezas, onSelect, mostrarAvisoSinArchivo = false }) {
  const aprobadasOMas = piezas.filter((p) => ['aprobado', 'programado', 'publicado'].includes(p.status))
  const visibles = aprobadasOMas
    .filter((p) => p.archivos?.[0])
    .sort((a, b) => (b.scheduledDates?.[0] || '').localeCompare(a.scheduledDates?.[0] || ''))
  const sinArchivo = aprobadasOMas.length - visibles.length

  return (
    <>
      {mostrarAvisoSinArchivo && sinArchivo > 0 && (
        <p className="crm-aviso crm-aviso--alerta">
          ⚠️ {sinArchivo} {sinArchivo === 1 ? 'pieza aprobada no tiene' : 'piezas aprobadas no tienen'} archivo y por eso no aparecen abajo.
        </p>
      )}
      {visibles.length === 0 ? (
        <p className="crm-muted">Todavía no hay piezas aprobadas con imagen para previsualizar el feed.</p>
      ) : (
        <div className="crm-feed">
          {visibles.map((p) => (
            <button key={p.id} className="crm-feed__celda" onClick={() => onSelect?.(p)} title={p.title}>
              <ArchivoPreview archivo={p.archivos[0]} alt={p.title} />
              {p.status === 'publicado' && <span className="crm-feed__publicado">Publicado</span>}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
