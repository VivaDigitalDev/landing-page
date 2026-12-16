import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

// Previsualización en pantalla completa de una miniatura, sin salir del CRM.
// "Ver original" sigue abriendo el archivo real (Drive o el NAS) en otra pestaña.
// embedUrl: para el archivo que no tiene miniatura propia (típicamente el NAS),
// o para reproducir un video, se embebe en vez de mostrar una imagen.
// total/indice/onAnterior/onSiguiente: cuando la pieza es un carrusel (varios
// archivos), agrega flechas y un contador para recorrerlo de a uno, como va a
// quedar publicado.
export default function Lightbox({ src, alt, href, embedUrl, total = 1, indice = 0, onAnterior, onSiguiente, onClose }) {
  const cerrarRef = useRef(null)
  const esCarrusel = total > 1

  useEffect(() => {
    cerrarRef.current?.focus()
    const cuerpo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
      if (esCarrusel && e.key === 'ArrowLeft') onAnterior?.()
      if (esCarrusel && e.key === 'ArrowRight') onSiguiente?.()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = cuerpo
    }
  }, [onClose, onAnterior, onSiguiente, esCarrusel])

  return createPortal(
    <div className="crm-lightbox" onClick={onClose}>
      <div className="crm-lightbox__panel" onClick={(e) => e.stopPropagation()}>
        {esCarrusel && (
          <button type="button" className="crm-lightbox__flecha crm-lightbox__flecha--izq" onClick={onAnterior} aria-label="Imagen anterior">‹</button>
        )}
        {embedUrl
          ? <iframe src={embedUrl} title={alt || 'Vista previa del archivo'} className="crm-lightbox__iframe" />
          : src
            ? <img src={src} alt={alt} />
            : <p className="crm-lightbox__sinvista">No hay miniatura para este archivo.</p>}
        {esCarrusel && (
          <button type="button" className="crm-lightbox__flecha crm-lightbox__flecha--der" onClick={onSiguiente} aria-label="Imagen siguiente">›</button>
        )}
        <div className="crm-lightbox__barra">
          {esCarrusel && <span className="crm-lightbox__contador">{indice + 1} / {total}</span>}
          {href && (
            <a className="crm-lightbox__link" href={href} target="_blank" rel="noreferrer">Ver original</a>
          )}
          <button ref={cerrarRef} type="button" className="crm-btn" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
