import { useEffect, useMemo, useState } from 'react'
import { useAdminContext } from './AdminShell.jsx'
import { crearClienteYUsuario } from '../lib/adminAccounts.js'
import { renombrarCliente, escucharTodasLasPiezas } from '../lib/data.js'

export default function Clientes() {
  const { clientes } = useAdminContext()
  const [piezas, setPiezas] = useState([])
  useEffect(() => escucharTodasLasPiezas(setPiezas), [])

  // Cuántas piezas tiene cada cliente y cuántas de esas están en revisión
  // (lo que más urge mirar): para no tener que entrar a Piezas y filtrar
  // por cliente solo para saber si alguien se quedó sin actividad.
  const porCliente = useMemo(() => {
    const map = {}
    for (const p of piezas) {
      const c = (map[p.clientId] ||= { total: 0, enRevision: 0 })
      c.total += 1
      if (p.status === 'en_revision') c.enRevision += 1
    }
    return map
  }, [piezas])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', password: '' })
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState('')
  const [creado, setCreado] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [nombreEditado, setNombreEditado] = useState('')
  const [guardandoNombre, setGuardandoNombre] = useState(false)

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  function empezarEdicion(cliente) {
    setEditandoId(cliente.id)
    setNombreEditado(cliente.name)
    setError('')
  }

  async function guardarNombre(id) {
    const nombre = nombreEditado.trim()
    if (!nombre) return
    setGuardandoNombre(true)
    setError('')
    try {
      await renombrarCliente(id, nombre)
      setEditandoId(null)
    } catch {
      setError('No se pudo renombrar el cliente. Probá de nuevo.')
    } finally {
      setGuardandoNombre(false)
    }
  }

  async function crear(e) {
    e.preventDefault()
    setCreando(true)
    setError('')
    try {
      await crearClienteYUsuario(form)
      setCreado({ nombre: form.nombre, email: form.email })
      setForm({ nombre: '', email: '', password: '' })
      setMostrarForm(false)
    } catch (err) {
      setError(err.code === 'auth/email-already-in-use' ? 'Ese email ya tiene una cuenta.' : 'No se pudo crear el cliente.')
    } finally {
      setCreando(false)
    }
  }

  return (
    <div className="crm-page crm-page--angosta">
      <div className="crm-page__header">
        <h1>Clientes</h1>
        {!mostrarForm && <button className="crm-btn" onClick={() => { setMostrarForm(true); setCreado(null) }}>+ Nuevo cliente</button>}
      </div>

      {creado && (
        <p className="crm-aviso">
          Listo: <strong>{creado.nombre}</strong> ya puede entrar al CRM con <strong>{creado.email}</strong> y la contraseña que le pusiste.
        </p>
      )}

      {mostrarForm && (
        <form onSubmit={crear} className="crm-form">
          <label>
            Nombre del cliente
            <input required value={form.nombre} onChange={set('nombre')} placeholder="Ej: Lola Pets" />
          </label>
          <label>
            Email para su login
            <input required type="email" value={form.email} onChange={set('email')} placeholder="cliente@mail.com" />
          </label>
          <label>
            Contraseña inicial
            <input required type="text" value={form.password} onChange={set('password')} minLength={6} placeholder="mínimo 6 caracteres" />
          </label>
          {error && <p className="crm-login__error">{error}</p>}
          <div className="crm-acciones">
            <button type="submit" className="crm-btn" disabled={creando}>{creando ? 'Creando…' : 'Crear cliente'}</button>
            <button type="button" className="crm-btn crm-btn--ghost" onClick={() => setMostrarForm(false)}>Cancelar</button>
          </div>
        </form>
      )}

      <ul className="crm-lista">
        {clientes.map((c) => (
          <li key={c.id} className="crm-lista__item">
            {editandoId === c.id ? (
              <>
                <input
                  className="crm-lista__input"
                  value={nombreEditado}
                  onChange={(e) => setNombreEditado(e.target.value)}
                  disabled={guardandoNombre}
                  autoFocus
                />
                <div className="crm-acciones">
                  <button className="crm-btn" onClick={() => guardarNombre(c.id)} disabled={guardandoNombre}>
                    {guardandoNombre ? 'Guardando…' : 'Guardar'}
                  </button>
                  <button className="crm-btn crm-btn--ghost" onClick={() => setEditandoId(null)} disabled={guardandoNombre}>
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <strong>{c.name}</strong>
                  <p className="crm-muted crm-lista__meta">
                    {porCliente[c.id]?.total
                      ? `${porCliente[c.id].total} pieza${porCliente[c.id].total === 1 ? '' : 's'}${
                          porCliente[c.id].enRevision ? ` · ${porCliente[c.id].enRevision} en revisión` : ''
                        }`
                      : 'Sin piezas todavía'}
                  </p>
                </div>
                <button className="crm-btn crm-btn--ghost" onClick={() => empezarEdicion(c)}>Editar</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
