import { Fragment, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAdminContext } from './AdminShell.jsx'
import { useAuth } from '../AuthContext.jsx'
import { crearPieza, actualizarPieza, obtenerPieza, actualizarSolicitud, ESTADOS, ESTADOS_RIESGOSOS, labelEstado, DESTINOS, destinoDePieza } from '../lib/data.js'
import { miniaturaDeDrive, esLinkDeCarpeta } from '../lib/drive.js'
import ArchivoPreview from '../components/ArchivoPreview.jsx'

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
    archivos: [{ nombre: '', url: '', miniatura: '' }],
    status: 'en_diseno',
    scheduledDates: [''],
    destino: ['feed'],
    origin: params.get('requestId') ? 'solicitud' : 'directo',
    requestId: params.get('requestId') || null,
  })
  const [cargando, setCargando] = useState(editando)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  // Punto de partida para decidir si el cambio de Estado es "riesgoso" (ver abajo):
  // una pieza nueva arranca sin estado previo, una existente lo trae de Firestore.
  const [estadoOriginal, setEstadoOriginal] = useState('en_diseno')
  const [confirmandoGuardado, setConfirmandoGuardado] = useState(false)

  useEffect(() => {
    if (!editando) return
    obtenerPieza(id).then((p) => {
      setForm({
        ...p,
        archivos: p.archivos?.length ? p.archivos.map((a) => ({ miniatura: '', ...a })) : [{ nombre: '', url: '', miniatura: '' }],
        scheduledDates: p.scheduledDates?.length ? p.scheduledDates : [''],
        destino: destinoDePieza(p),
      })
      setEstadoOriginal(p.status)
      setCargando(false)
    })
  }, [id, editando])

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const setEstado = (e) => {
    setForm((f) => ({ ...f, status: e.target.value }))
    setConfirmandoGuardado(false)
  }
  const setArchivo = (i, campo, valor) =>
    setForm((f) => ({ ...f, archivos: f.archivos.map((a, j) => (j === i ? { ...a, [campo]: valor } : a)) }))
  const addArchivo = () => setForm((f) => ({ ...f, archivos: [...f.archivos, { nombre: '', url: '', miniatura: '' }] }))
  const quitarArchivo = (i) => setForm((f) => ({ ...f, archivos: f.archivos.filter((_, j) => j !== i) }))

  const toggleDestino = (id) => setForm((f) => {
    const activo = f.destino.includes(id)
    if (activo && f.destino.length === 1) return f // tiene que quedar al menos uno marcado
    return { ...f, destino: activo ? f.destino.filter((d) => d !== id) : [...f.destino, id] }
  })

  const setFecha = (i, valor) => setForm((f) => ({ ...f, scheduledDates: f.scheduledDates.map((d, j) => (j === i ? valor : d)) }))
  const addFecha = () => setForm((f) => ({ ...f, scheduledDates: [...f.scheduledDates, ''] }))
  const quitarFecha = (i) => setForm((f) => ({ ...f, scheduledDates: f.scheduledDates.filter((_, j) => j !== i) }))

  async function guardar(e) {
    e.preventDefault()
    const archivos = form.archivos
      .map((a) => ({
        nombre: a.nombre.trim(),
        url: a.url.trim(),
        ...(a.miniatura?.trim() ? { miniatura: a.miniatura.trim() } : {}),
      }))
      .filter((a) => a.url)
    if (form.status === 'en_revision' && !archivos.length) {
      setError('No se puede mandar a revisión sin un archivo adjunto. Agregá uno primero.')
      return
    }
    const esRiesgoso = form.status !== estadoOriginal &&
      (ESTADOS_RIESGOSOS.includes(form.status) || estadoOriginal === 'publicado')
    if (esRiesgoso && !confirmandoGuardado) {
      setConfirmandoGuardado(true)
      return
    }
    setConfirmandoGuardado(false)
    setGuardando(true)
    setError('')
    const scheduledDates = [...new Set(form.scheduledDates.filter(Boolean))].sort()
    try {
      if (editando) {
        await actualizarPieza(id, { ...form, archivos, scheduledDates })
        navigate(`/piezas/${id}`)
      } else {
        const ref = await crearPieza({ ...form, archivos, scheduledDates, createdBy: user.uid })
        if (form.requestId) await actualizarSolicitud(form.requestId, { status: 'en_proceso' })
        navigate(`/piezas/${ref.id}`)
      }
    } catch {
      setError('No se pudo guardar la pieza. Revisá tu conexión y probá de nuevo.')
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
          <select value={form.status} onChange={setEstado} disabled={confirmandoGuardado}>
            {ESTADOS.map((est) => <option key={est.id} value={est.id}>{est.label}</option>)}
          </select>
        </label>
        {confirmandoGuardado && (
          <div className="crm-confirm">
            <p>
              ¿Guardar con el estado "{labelEstado(form.status)}"?
              {!form.archivos.some((a) => a.url.trim()) && ' Esta pieza no tiene ningún archivo adjunto.'}
            </p>
            <div className="crm-acciones">
              <button type="submit" className="crm-btn" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Sí, guardar'}
              </button>
              <button type="button" className="crm-btn crm-btn--ghost" onClick={() => setConfirmandoGuardado(false)} disabled={guardando}>
                Cancelar
              </button>
            </div>
          </div>
        )}
        <div className="crm-form__drive">
          <div className="crm-form__fecha-header">
            <span>Fechas de publicación {form.scheduledDates.filter(Boolean).length > 1 && '(se repite)'}</span>
            <div className="crm-checks">
              {DESTINOS.map((d) => (
                <label key={d.id} className="crm-checks__item">
                  <input
                    type="checkbox"
                    checked={form.destino.includes(d.id)}
                    onChange={() => toggleDestino(d.id)}
                  />
                  {d.label}
                </label>
              ))}
            </div>
          </div>
          {form.scheduledDates.map((fecha, i) => (
            <div key={i} className="crm-form__drive-row">
              <input type="date" value={fecha} onChange={(e) => setFecha(i, e.target.value)} />
              <button type="button" onClick={() => quitarFecha(i)} aria-label="Quitar">✕</button>
            </div>
          ))}
          <button type="button" className="crm-btn crm-btn--ghost" onClick={addFecha}>+ Agregar otra fecha</button>
        </div>
        <div className="crm-form__drive">
          <span>
            Archivos (link de Drive o de cualquier otra nube)
            <br />
            <small className="crm-muted">Pegá el link de ese archivo puntual, no el de la carpeta que lo contiene.</small>
          </span>
          {form.archivos.map((archivo, i) => (
            <Fragment key={i}>
              <div className="crm-form__drive-row">
                <input
                  value={archivo.nombre}
                  onChange={(e) => setArchivo(i, 'nombre', e.target.value)}
                  placeholder="Nombre (opcional)"
                  className="crm-form__archivo-nombre"
                />
                <input
                  value={archivo.url}
                  onChange={(e) => setArchivo(i, 'url', e.target.value)}
                  placeholder="https://drive.google.com/file/d/... o cualquier link"
                />
                {archivo.url && <ArchivoPreview archivo={archivo} />}
                <button type="button" onClick={() => quitarArchivo(i)} aria-label="Quitar">✕</button>
              </div>
              {archivo.url && !esLinkDeCarpeta(archivo.url) && !miniaturaDeDrive(archivo.url) && (
                <input
                  className="crm-form__miniatura"
                  value={archivo.miniatura || ''}
                  onChange={(e) => setArchivo(i, 'miniatura', e.target.value)}
                  placeholder="URL de una miniatura para que se vea en el Feed (opcional, no es de Drive)"
                />
              )}
            </Fragment>
          ))}
          <button type="button" className="crm-btn crm-btn--ghost" onClick={addArchivo}>+ Agregar archivo</button>
        </div>
        {error && <p className="crm-login__error">{error}</p>}
        {!confirmandoGuardado && (
          <button type="submit" className="crm-btn" disabled={guardando}>
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear pieza'}
          </button>
        )}
      </form>
    </div>
  )
}
