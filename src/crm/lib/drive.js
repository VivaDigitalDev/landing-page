// Convierte un link para compartir de Google Drive en una URL de miniatura liviana,
// sin descargar ni guardar el archivo. El archivo tiene que estar compartido como
// "Cualquier persona con el enlace puede ver".
const PATRONES = [
  /\/file\/d\/([^/]+)/, // .../file/d/ID/view
  /[?&]id=([^&]+)/, // ...?id=ID  (open?id=, uc?id=)
  /\/d\/([^/]+)/, // variantes cortas
]

function esLinkDeDrive(link) {
  try {
    return /(^|\.)(drive|docs)\.google\.com$/.test(new URL(link).hostname)
  } catch {
    return false
  }
}

export function idDeDriveLink(link) {
  if (!link || !esLinkDeDrive(link)) return null
  for (const re of PATRONES) {
    const m = link.match(re)
    if (m) return m[1]
  }
  return null
}

export function miniaturaDeDrive(link, ancho = 800) {
  const id = idDeDriveLink(link)
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${ancho}` : null
}

export function linkVerEnDrive(link) {
  const id = idDeDriveLink(link)
  return id ? `https://drive.google.com/file/d/${id}/view` : link
}

// El NAS Ugreen (ug.link) permite embeberse en un iframe de otro sitio. Otros
// servicios lo bloquean con su propia Content-Security-Policy (frame-ancestors):
// intentar embeberlos deja un recuadro en blanco sin aviso, así que solo se
// embebe lo que sabemos que anda.
export function esLinkDeNAS(link) {
  try {
    return /(^|\.)ug\.link$/.test(new URL(link).hostname)
  } catch {
    return false
  }
}

function esLinkDeDriveVivaDigital(link) {
  try {
    return new URL(link).hostname === 'drive.vivadigital.com.ar'
  } catch {
    return false
  }
}

const VIDEO_EXT = ['mp4', 'mov', 'webm', 'avi']

export function esVideoPorNombre(nombre) {
  return VIDEO_EXT.includes((nombre || '').split('.').pop()?.toLowerCase())
}

// El Drive propio (drive.vivadigital.com.ar, Nextcloud) sirve la miniatura real
// del archivo agregando "/preview" al final del link para compartir que se pega
// tal cual; es una imagen servida directo (no un iframe), así que no choca con su
// CSP. El link que se guarda y al que lleva "ver archivo" queda sin tocar. Pero
// ese servidor no genera "/preview" de videos (solo de imágenes): para un video
// ahí, forzarlo solo daría una miniatura rota, así que queda en manos de la
// portada puesta a mano (si hay una).
export function miniaturaDeDriveVivaDigital(link, nombre) {
  if (!link || !esLinkDeDriveVivaDigital(link) || esVideoPorNombre(nombre)) return null
  return `${link.replace(/\/+$/, '')}/preview`
}

// Para un video, arma la URL que lo reproduce de verdad (no solo su portada),
// para embeber en un iframe. El NAS Ugreen permite embeber tal cual su propia
// página para compartir; Google Drive tiene su propio endpoint "/preview"
// pensado para eso. El Drive propio (Nextcloud) bloquea el embed con su propia
// Content-Security-Policy (frame-ancestors): no hay forma de reproducirlo acá,
// así que para ese caso (y cualquier otro no reconocido) devuelve null.
export function embedDeVideo(link, nombre) {
  if (!esVideoPorNombre(nombre)) return null
  if (esLinkDeNAS(link)) return link
  const id = idDeDriveLink(link)
  return id ? `https://drive.google.com/file/d/${id}/preview` : null
}

// Resume cómo mostrar un archivo { url, nombre?, miniatura? } en un visor: su
// miniatura (si hay una, real o puesta a mano), la URL que lo reproduce si es
// un video embebible, y el link al que debería llevar "Ver original". Junta en
// un solo lugar la misma detección que usa ArchivoPreview, para no repetirla
// en el navegador de carrusel del feed.
export function vistaDeArchivo(archivo) {
  const { url, nombre, miniatura: miniaturaManual } = archivo || {}
  const miniaturaDrive = miniaturaDeDrive(url)
  const miniatura = miniaturaDrive || miniaturaDeDriveVivaDigital(url, nombre) || miniaturaManual
  return {
    miniatura,
    embedUrl: embedDeVideo(url, nombre),
    href: miniaturaDrive ? linkVerEnDrive(url) : url,
  }
}

// Detecta los casos conocidos de "pegaron el link de la carpeta entera, no el del
// archivo puntual" (Drive y el NAS Ugreen/ug.link). No cubre todas las nubes posibles:
// es un aviso para los casos más comunes, no una garantía.
export function esLinkDeCarpeta(link) {
  if (!link) return false
  try {
    const u = new URL(link)
    if (esLinkDeDrive(link)) return u.pathname.includes('/folders/')
    if (/(^|\.)ug\.link$/.test(u.hostname)) return /share-list/.test(u.pathname + u.search)
    return false
  } catch {
    return false
  }
}
