import { useState } from 'react'
import { miniaturaDeDrive, linkVerEnDrive, esLinkDeCarpeta, esLinkDeNAS, miniaturaDeDriveVivaDigital, esVideoPorNombre, embedDeVideo } from '../lib/drive.js'
import Lightbox from './Lightbox.jsx'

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
  const miniaturaPropia = miniaturaDeDriveVivaDigital(url, nombre)
  const miniatura = miniaturaDrive || miniaturaPropia || miniaturaManual
  // Si el archivo es un video que se puede embeber (NAS o Drive), esta es la URL
  // que lo reproduce de verdad; se usa en vez de la portada en cuanto se abre el
  // visor, así que tocar la portada reproduce el video ahí mismo, no la reagranda.
  const video = embedDeVideo(url, nombre)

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
          {video && <span className="crm-thumb__play" aria-hidden="true">▶</span>}
        </button>
        {previsualizando && (
          <Lightbox
            src={miniatura}
            alt={alt}
            embedUrl={video}
            href={miniaturaDrive ? linkVerEnDrive(url) : url}
            onClose={() => setPrevisualizando(false)}
          />
        )}
      </>
    )
  }

  const esNAS = esLinkDeNAS(url)

  if (video) {
    // Un video sin portada propia (NAS, o Drive sin miniatura): el botón ya
    // avisa que es un video y el visor lo reproduce directo al tocarlo.
    return (
      <>
        <button
          type="button" className="crm-thumb crm-thumb--archivo"
          onClick={() => setPrevisualizando(true)} title={nombre || url}
        >
          <span className="crm-thumb__icono">🎬</span>
          <span className="crm-thumb__nombre">{nombre || 'Ver archivo'}</span>
        </button>
        {previsualizando && (
          <Lightbox embedUrl={video} alt={nombre} href={url} onClose={() => setPrevisualizando(false)} />
        )}
      </>
    )
  }

  if (!esNAS) {
    // Un archivo que no es de Drive, del Drive propio ni del NAS Ugreen: no
    // sabemos si ese sitio permite embeberse en un iframe (algunos lo bloquean
    // con su propia política de seguridad y dejarían un recuadro en blanco sin
    // aviso), así que se abre directo en una pestaña nueva en vez de intentarlo.
    return (
      <a className="crm-thumb crm-thumb--archivo" href={url} target="_blank" rel="noreferrer" title={nombre || url}>
        <span className="crm-thumb__icono">{esVideoPorNombre(nombre) ? '🎬' : '🖼️'}</span>
        <span className="crm-thumb__nombre">{nombre || 'Ver archivo'}</span>
      </a>
    )
  }

  // Es una imagen del NAS Ugreen (ug.link): no tiene un endpoint público de
  // miniatura, pero su propia página para compartir sí se puede embeber en un
  // iframe, así que se incrusta directo, sin esperar un clic. Tarda unos
  // segundos en mostrar la foto real; mientras tanto se ve su propia pantalla
  // de carga (o, si el link venció, su propio aviso de error) sin ningún
  // estilo nuestro. No hay forma de leer ese estado desde afuera (es de otro
  // origen), así que el skeleton de acá no sabe si ya cargó: tapa esa
  // ventana inicial por un tiempo fijo y después se esconde sola, haya
  // terminado o no. pointer-events:none porque es solo para mirar, no interactuar.
  return (
    <div className="crm-thumb crm-thumb--embed" title={nombre || url}>
      <iframe src={url} title={alt || nombre || 'Vista previa del archivo'} className="crm-thumb__iframe" />
      <div className="crm-thumb__skeleton" aria-hidden="true" />
    </div>
  )
}
