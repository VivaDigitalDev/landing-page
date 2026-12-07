import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClienteContext } from './ClienteShell.jsx'
import { escucharPiezasDeCliente } from '../lib/data.js'
import Calendario from '../components/Calendario.jsx'

export default function CalendarioCliente() {
  const { clientId } = useClienteContext()
  const [piezas, setPiezas] = useState([])
  const navigate = useNavigate()

  useEffect(() => escucharPiezasDeCliente(clientId, setPiezas), [clientId])

  return (
    <div className="crm-page">
      <h1>Calendario de publicación</h1>
      <Calendario piezas={piezas} onSelect={(p) => navigate(`/piezas/${p.id}`)} />
    </div>
  )
}
