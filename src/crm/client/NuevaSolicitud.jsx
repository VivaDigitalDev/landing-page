import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClienteContext } from './ClienteShell.jsx'
import { useAuth } from '../AuthContext.jsx'
import { crearSolicitud } from '../lib/data.js'

export default function NuevaSolicitud() {
  const { clientId } = useClienteContext()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [texto, setTexto] = useState('')
  const [mesObjetivo, setMesObjetivo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    try {
      await crearSolicitud({ clientId, texto: texto.trim(), mesObjetivo, createdBy: user.uid })
      setEnviado(true)
      setTexto('')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="crm-page crm-page--angosta">
      <h1>Pedir algo para el próximo mes</h1>
      <p className="crm-muted">Contanos qué producto, servicio o evento querés destacar.</p>
      {enviado && <p className="crm-aviso">¡Listo! Ya le llegó a Viva Digital.</p>}
      <form onSubmit={enviar} className="crm-form">
        <label>
          Mes
          <input type="month" value={mesObjetivo} onChange={(e) => setMesObjetivo(e.target.value)} />
        </label>
        <label>
          ¿Qué querés destacar?
          <textarea required rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ej: lanzamos la colchoneta nueva, queremos un combo de verano…" />
        </label>
        <button type="submit" className="crm-btn" disabled={enviando || !texto.trim()}>
          {enviando ? 'Enviando…' : 'Enviar pedido'}
        </button>
      </form>
    </div>
  )
}
