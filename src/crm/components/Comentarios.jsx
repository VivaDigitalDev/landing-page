import { useEffect, useState } from 'react'
import { useAuth } from '../AuthContext.jsx'
import { escucharComentarios, crearComentario, actualizarComentario, formatearFechaHora } from '../lib/data.js'

function Comentario({ c, puedeEditar, onGuardar }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState(c.text)
  const [guardando, setGuardando] = useState(false)

  async function guardar() {
    if (!texto.trim() || texto.trim() === c.text) { setEditando(false); return }
    setGuardando(true)
    try {
      await onGuardar(texto.trim())
      setEditando(false)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <li className={`crm-comentario crm-comentario--${c.authorRole}`}>
      <div className="crm-comentario__cabecera">
        <strong>{c.authorName}</strong>
        <span className="crm-comentario__fecha">
          {formatearFechaHora(c.createdAt)}{c.editedAt && ' · editado'}
        </span>
      </div>
      {editando ? (
        <div className="crm-comentario__edicion">
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={2} autoFocus />
          <div className="crm-acciones">
            <button className="crm-btn" onClick={guardar} disabled={guardando || !texto.trim()}>
              {guardando ? 'Guardando…' : 'Guardar'}
            </button>
            <button className="crm-btn crm-btn--ghost" onClick={() => { setTexto(c.text); setEditando(false) }} disabled={guardando}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <p>{c.text}</p>
          {puedeEditar && <button type="button" className="crm-comentario__editar" onClick={() => setEditando(true)}>Editar</button>}
        </>
      )}
    </li>
  )
}

export default function Comentarios({ pieceId, ronda = 1 }) {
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
        ronda,
      })
      setTexto('')
    } catch {
      setError('No se pudo enviar el comentario. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  // Los comentarios de piezas creadas antes de las rondas no tienen "ronda": se
  // tratan como ronda 1. Solo se muestran los encabezados "Ronda N" cuando hay
  // más de una, para no ensuciar el caso común de una sola ronda de revisión.
  const rondas = [...new Set(comentarios.map((c) => c.ronda || 1))].sort((a, b) => a - b)

  return (
    <div className="crm-comentarios">
      <h3>Comentarios de la revisión</h3>
      {comentarios.length === 0 && <p className="crm-muted">Todavía no hay comentarios.</p>}
      {rondas.map((r) => (
        <div key={r}>
          {rondas.length > 1 && <p className="crm-comentarios__ronda">Ronda {r}</p>}
          <ul className="crm-comentarios__lista">
            {comentarios.filter((c) => (c.ronda || 1) === r).map((c) => (
              <Comentario
                key={c.id}
                c={c}
                puedeEditar={c.authorUid === user.uid}
                onGuardar={(nuevoTexto) => actualizarComentario(c.id, nuevoTexto)}
              />
            ))}
          </ul>
        </div>
      ))}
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
