import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { escucharTodasLasPiezas } from '../lib/data.js'
import Calendario from '../components/Calendario.jsx'

export default function CalendarioAdmin() {
  const { clientes, clientId } = useAdminContext()
  const [piezas, setPiezas] = useState([])
  const navigate = useNavigate()

  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  const nombreCliente = (id) => clientes.find((c) => c.id === id)?.name || ''
  const visibles = (clientId ? piezas.filter((p) => p.clientId === clientId) : piezas)
    .map((p) => ({ ...p, clientName: clientId ? null : nombreCliente(p.clientId) }))

  return (
    <div className="crm-page">
      <h1>Calendario de publicación</h1>
      <Calendario piezas={visibles} onSelect={(p) => navigate(`/piezas/${p.id}`)} editable />
      <p className="crm-muted">Arrastrá una pieza a otro día para reprogramarla. Para cambiarle el estado, entrá a la pieza.</p>
    </div>
  )
}
