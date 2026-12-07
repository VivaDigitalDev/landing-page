import { labelEstado } from '../lib/data.js'

export default function EstadoBadge({ estado }) {
  return <span className={`crm-badge crm-badge--${estado}`}>{labelEstado(estado)}</span>
}
