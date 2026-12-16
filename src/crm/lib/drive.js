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

// El Drive propio (drive.vivadigital.com.ar, Nextcloud) sirve la miniatura real
// del archivo agregando "/preview" al final del link para compartir que se pega
// tal cual; es una imagen servida directo (no un iframe), así que no choca con su
// CSP. El link que se guarda y al que lleva "ver archivo" queda sin tocar.
export function miniaturaDeDriveVivaDigital(link) {
  if (!link || !esLinkDeDriveVivaDigital(link)) return null
  return `${link.replace(/\/+$/, '')}/preview`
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
