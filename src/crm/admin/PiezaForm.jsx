import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { useAuth } from '../AuthContext.jsx'
import { crearPieza, actualizarPieza, obtenerPieza, actualizarSolicitud, ESTADOS } from '../lib/data.js'
import DriveThumb from '../components/DriveThumb.jsx'

export default function PiezaForm() {
  const { id } = useParams()
  const editando = Boolean(id)
  const [params] = useSearchParams()
  const { clientes, clientId } = useAdminContext()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    clientId: params.get('clientId') || clientId || '',
    title: params.get('title') || '',
    copy: '',
    driveLinks: [''],
    status: 'en_diseno',
    scheduledDates: [''],
    origin: params.get('requestId') ? 'solicitud' : 'directo',
    requestId: params.get('requestId') || null,
  })
  const [cargando, setCargando] = useState(editando)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!editando) return
    obtenerPieza(id).then((p) => {
      setForm({
        ...p,
        driveLinks: p.driveLinks?.length ? p.driveLinks : [''],
        scheduledDates: p.scheduledDates?.length ? p.scheduledDates : [''],
      })
      setCargando(false)
    })
  }, [id, editando])

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const setLink = (i, valor) => setForm((f) => ({ ...f, driveLinks: f.driveLinks.map((l, j) => (j === i ? valor : l)) }))
  const addLink = () => setForm((f) => ({ ...f, driveLinks: [...f.driveLinks, ''] }))
  const quitarLink = (i) => setForm((f) => ({ ...f, driveLinks: f.driveLinks.filter((_, j) => j !== i) }))

  const setFecha = (i, valor) => setForm((f) => ({ ...f, scheduledDates: f.scheduledDates.map((d, j) => (j === i ? valor : d)) }))
  const addFecha = () => setForm((f) => ({ ...f, scheduledDates: [...f.scheduledDates, ''] }))
  const quitarFecha = (i) => setForm((f) => ({ ...f, scheduledDates: f.scheduledDates.filter((_, j) => j !== i) }))

  async function guardar(e) {
    e.preventDefault()
    setGuardando(true)
    const driveLinks = form.driveLinks.map((l) => l.trim()).filter(Boolean)
    const scheduledDates = [...new Set(form.scheduledDates.filter(Boolean))].sort()
    try {
      if (editando) {
        await actualizarPieza(id, { ...form, driveLinks, scheduledDates })
        navigate(`/piezas/${id}`)
      } else {
        const ref = await crearPieza({ ...form, driveLinks, scheduledDates, createdBy: user.uid })
        if (form.requestId) await actualizarSolicitud(form.requestId, { status: 'en_proceso' })
        navigate(`/piezas/${ref.id}`)
      }
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) return <p className="crm-page">Cargando…</p>

  return (
    <div className="crm-page crm-page--angosta">
      <h1>{editando ? 'Editar pieza' : 'Nueva pieza'}</h1>
      <form onSubmit={guardar} className="crm-form">
        <label>
          Cliente
          <select required value={form.clientId} onChange={set('clientId')}>
            <option value="" disabled>Elegir cliente…</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>
          Título / qué se destaca
          <input required value={form.title} onChange={set('title')} placeholder="Ej: Carmona invierno" />
        </label>
        <label>
          Copy
          <textarea rows={6} value={form.copy} onChange={set('copy')} placeholder="Texto del posteo…" />
        </label>
        <label>
          Estado
          <select value={form.status} onChange={set('status')}>
            {ESTADOS.map((est) => <option key={est.id} value={est.id}>{est.label}</option>)}
          </select>
        </label>
        <div className="crm-form__drive">
          <span>Fechas de publicación {form.scheduledDates.filter(Boolean).length > 1 && '(se repite)'}</span>
          {form.scheduledDates.map((fecha, i) => (
            <div key={i} className="crm-form__drive-row">
              <input type="date" value={fecha} onChange={(e) => setFecha(i, e.target.value)} />
              <button type="button" onClick={() => quitarFecha(i)} aria-label="Quitar">✕</button>
            </div>
          ))}
          <button type="button" className="crm-btn crm-btn--ghost" onClick={addFecha}>+ Agregar otra fecha</button>
        </div>
        <div className="crm-form__drive">
          <span>Imágenes (links de Drive)</span>
          {form.driveLinks.map((link, i) => (
            <div key={i} className="crm-form__drive-row">
              <input
                value={link}
                onChange={(e) => setLink(i, e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
              />
              {link && <DriveThumb link={link} />}
              <button type="button" onClick={() => quitarLink(i)} aria-label="Quitar">✕</button>
            </div>
          ))}
          <button type="button" className="crm-btn crm-btn--ghost" onClick={addLink}>+ Agregar imagen</button>
        </div>
        <button type="submit" className="crm-btn" disabled={guardando}>
          {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear pieza'}
        </button>
      </form>
    </div>
  )
}
