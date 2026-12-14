import { miniaturaDeDrive, linkVerEnDrive, esLinkDeCarpeta } from '../lib/drive.js'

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

  if (miniatura) {
    return (
      <a className="crm-thumb" href={miniaturaDrive ? linkVerEnDrive(url) : url} target="_blank" rel="noreferrer">
        <img src={miniatura} alt={alt} loading="lazy" />
      </a>
    )
  }

  const esVideo = VIDEO_EXT.includes(extensionDe(nombre))
  return (
    <a className="crm-thumb crm-thumb--archivo" href={url} target="_blank" rel="noreferrer" title={nombre || url}>
      <span className="crm-thumb__icono">{esVideo ? '🎬' : '🖼️'}</span>
      <span className="crm-thumb__nombre">{nombre || 'Ver archivo'}</span>
    </a>
  )
}
