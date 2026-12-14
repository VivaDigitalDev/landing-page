import { useState } from 'react'
import { miniaturaDeDrive, linkVerEnDrive, esLinkDeCarpeta } from '../lib/drive.js'
import Lightbox from './Lightbox.jsx'

const VIDEO_EXT = ['mp4', 'mov', 'webm', 'avi']

function extensionDe(nombre) {
  return (nombre || '').split('.').pop()?.toLowerCase()
}

// archivo: { url, nombre?, miniatura? }. Si el link es de Google Drive, muestra la
// miniatura real. Si no, pero alguien pegó una URL de miniatura a mano (ej. para un
// archivo en el NAS, que no tiene un endpoint de miniatura público conocido), muestra
// esa imagen. Si no hay ninguna de las dos, muestra una tarjeta liviana con el nombre
// del archivo que lleva al link, sin descargar ni pesar la página.
export default function ArchivoPreview({ archivo, alt = '' }) {
  const { url, nombre, miniatura: miniaturaManual } = archivo
  const [rota, setRota] = useState(false)
  const [previsualizando, setPrevisualizando] = useState(false)

  if (!url) return <div className="crm-thumb crm-thumb--roto">Link inválido</div>

  if (esLinkDeCarpeta(url)) {
    return (
      <a
        className="crm-thumb crm-thumb--carpeta"
        href={url} target="_blank" rel="noreferrer"
        title="Este link abre una carpeta entera, no este archivo puntual"
      >
        <span className="crm-thumb__icono">⚠️</span>
        <span className="crm-thumb__nombre">Es un link de carpeta, no del archivo. Hay que cambiarlo.</span>
      </a>
    )
  }

  const miniaturaDrive = miniaturaDeDrive(url)
  const miniatura = miniaturaDrive || miniaturaManual

  if (miniatura && rota) {
    return (
      <a className="crm-thumb crm-thumb--roto" href={url} target="_blank" rel="noreferrer" title="La miniatura no cargó">
        <span>⚠️ No se pudo cargar</span>
      </a>
    )
  }

  if (miniatura) {
    return (
      <>
        <button type="button" className="crm-thumb" onClick={() => setPrevisualizando(true)}>
          <img src={miniatura} alt={alt} loading="lazy" onError={() => setRota(true)} />
        </button>
        {previsualizando && (
          <Lightbox
            src={miniatura}
            alt={alt}
            href={miniaturaDrive ? linkVerEnDrive(url) : url}
            onClose={() => setPrevisualizando(false)}
          />
        )}
      </>
    )
  }

  const esVideo = VIDEO_EXT.includes(extensionDe(nombre))
  return (
    <>
      <button
        type="button" className="crm-thumb crm-thumb--archivo"
        onClick={() => setPrevisualizando(true)} title={nombre || url}
      >
        <span className="crm-thumb__icono">{esVideo ? '🎬' : '🖼️'}</span>
        <span className="crm-thumb__nombre">{nombre || 'Ver archivo'}</span>
      </button>
      {previsualizando && (
        // No es un link de Drive: no hay forma de sacarle una miniatura liviana
        // (el NAS no tiene un endpoint público para eso), así que se embebe la
        // página para compartir tal cual (es su propio visor de archivo/carpeta).
        <Lightbox embedUrl={url} alt={nombre} href={url} onClose={() => setPrevisualizando(false)} />
      )}
    </>
  )
}
