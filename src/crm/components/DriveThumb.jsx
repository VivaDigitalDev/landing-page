import { miniaturaDeDrive, linkVerEnDrive } from '../lib/drive.js'

export default function DriveThumb({ link, alt = '' }) {
  const src = miniaturaDeDrive(link)
  if (!src) return <div className="crm-thumb crm-thumb--roto">Link de Drive inválido</div>
  return (
    <a className="crm-thumb" href={linkVerEnDrive(link)} target="_blank" rel="noreferrer">
      <img src={src} alt={alt} loading="lazy" />
    </a>
  )
}
