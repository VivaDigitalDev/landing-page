import { useEffect, useState } from 'react'
import { useClienteContext } from './ClienteShell.jsx'
import { useAuth } from '../AuthContext.jsx'
import { escucharPiezasDeCliente } from '../lib/data.js'
import FeedPreview from '../components/FeedPreview.jsx'

export default function FeedCliente() {
  const { clientId } = useClienteContext()
  const { perfil } = useAuth()
  const [piezas, setPiezas] = useState([])

  useEffect(() => escucharPiezasDeCliente(clientId, setPiezas), [clientId])

  return (
    <div className="crm-page">
      <h1>Preview de tu feed</h1>
      <FeedPreview piezas={piezas} clienteNombre={perfil?.clientName} />
    </div>
  )
}
