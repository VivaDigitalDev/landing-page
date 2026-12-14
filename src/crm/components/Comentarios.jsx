import { useEffect, useState } from 'react'
import { useAuth } from '../AuthContext.jsx'
import { escucharComentarios, crearComentario } from '../lib/data.js'

export default function Comentarios({ pieceId }) {
  const { user, perfil, esAdmin } = useAuth()
  const [comentarios, setComentarios] = useState([])
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => escucharComentarios(pieceId, setComentarios), [pieceId])

  async function enviar(e) {
    e.preventDefault()
    if (!texto.trim()) return
    setEnviando(true)
    setError('')
    try {
      await crearComentario({
        pieceId,
        authorUid: user.uid,
        authorName: perfil?.name || user.email,
        authorRole: esAdmin ? 'admin' : 'client',
        text: texto.trim(),
      })
      setTexto('')
    } catch {
      setError('No se pudo enviar el comentario. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="crm-comentarios">
      <h3>Comentarios de la revisión</h3>
      {comentarios.length === 0 && <p className="crm-muted">Todavía no hay comentarios.</p>}
      <ul className="crm-comentarios__lista">
        {comentarios.map((c) => (
          <li key={c.id} className={`crm-comentario crm-comentario--${c.authorRole}`}>
            <strong>{c.authorName}</strong>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>
      <form onSubmit={enviar} className="crm-comentarios__form">
        <textarea
          placeholder="Escribí tu comentario…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={2}
        />
        {error && <p className="crm-login__error">{error}</p>}
        <button type="submit" className="crm-btn" disabled={enviando || !texto.trim()}>
          {enviando ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
    </div>
  )
}
