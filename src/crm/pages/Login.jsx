import { useState } from 'react'
import { useAuth } from '../AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError('Email o contraseña incorrectos.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="crm-login">
      <form className="crm-login__card" onSubmit={onSubmit}>
        <div className="crm-login__brand">*VIVA</div>
        <h1>Ingresar al CRM</h1>
        <label>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </label>
        <label>
          Contraseña
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="crm-login__error">{error}</p>}
        <button type="submit" disabled={cargando}>{cargando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </div>
  )
}
