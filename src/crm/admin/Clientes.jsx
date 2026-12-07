import { useState } from 'react'
import { useAdminContext } from './AdminShell.jsx'
import { crearClienteYUsuario } from '../lib/adminAccounts.js'

export default function Clientes() {
  const { clientes } = useAdminContext()
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', password: '' })
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState('')
  const [creado, setCreado] = useState(null)

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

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
            <strong>{c.name}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
