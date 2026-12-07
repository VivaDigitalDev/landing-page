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
