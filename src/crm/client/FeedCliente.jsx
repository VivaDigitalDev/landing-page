import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClienteContext } from './ClienteShell.jsx'
import { escucharPiezasDeCliente } from '../lib/data.js'
import FeedPreview from '../components/FeedPreview.jsx'

export default function FeedCliente() {
  const { clientId } = useClienteContext()
  const [piezas, setPiezas] = useState([])
  const navigate = useNavigate()

  useEffect(() => escucharPiezasDeCliente(clientId, setPiezas), [clientId])

  return (
    <div className="crm-page">
      <h1>Preview de tu feed</h1>
      <FeedPreview piezas={piezas} onSelect={(p) => navigate(`/piezas/${p.id}`)} />
    </div>
  )
}
