import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

// Previsualización en pantalla completa de una miniatura, sin salir del CRM.
// "Ver original" sigue abriendo el archivo real (Drive o el NAS) en otra pestaña.
export default function Lightbox({ src, alt, href, onClose }) {
  const cerrarRef = useRef(null)

  useEffect(() => {
    cerrarRef.current?.focus()
    const cuerpo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = cuerpo
    }
  }, [onClose])

  return createPortal(
    <div className="crm-lightbox" onClick={onClose}>
      <div className="crm-lightbox__panel" onClick={(e) => e.stopPropagation()}>
        <img src={src} alt={alt} />
        <div className="crm-lightbox__barra">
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
