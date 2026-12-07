import { useState } from 'react'
import { sendPasswordResetEmail } from 'firebase/auth'
import { useAuth } from '../AuthContext.jsx'
import { auth } from '../firebaseClient.js'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [verContrasena, setVerContrasena] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [cargando, setCargando] = useState(false)
  const [enviandoReset, setEnviandoReset] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    setCargando(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(mensajeError(err.code))
    } finally {
      setCargando(false)
    }
  }

  function mensajeError(code) {
    if (code === 'auth/too-many-requests') {
      return 'Demasiados intentos fallidos. Esperá unos minutos y volvé a probar, o usá "¿Olvidaste tu contraseña?".'
    }
    if (code === 'auth/invalid-email') return 'Ese email no es válido.'
    if (code === 'auth/user-disabled') return 'Esta cuenta está deshabilitada. Avisale a Vicky.'
    if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return 'Email o contraseña incorrectos.'
    }
    return `No se pudo ingresar (${code || 'error desconocido'}). Probá de nuevo.`
  }

  async function olvideContrasena() {
    if (!email.trim()) {
      setError('Escribí tu email arriba y volvé a tocar "Olvidé mi contraseña".')
      return
    }
    setError('')
    setAviso('')
    setEnviandoReset(true)
    try {
      await sendPasswordResetEmail(auth, email.trim())
    } catch {
      // No revelamos si el email existe o no, por seguridad.
    } finally {
      setEnviandoReset(false)
      setAviso('Si ese email tiene una cuenta, te mandamos instrucciones para cambiar la contraseña.')
    }
  }

  return (
    <div className="crm-login">
      <form className="crm-login__card" onSubmit={onSubmit}>
        <div className="crm-login__brand">*VIVA</div>
        <h1>Ingresar al CRM</h1>
        <label>
          Email
          <input
            type="email" name="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            autoFocus autoComplete="username"
          />
        </label>
        <label>
          Contraseña
          <div className="crm-login__contrasena">
            <input
              type={verContrasena ? 'text' : 'password'} name="password" required value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
            />
            <button
              type="button" className="crm-login__ver-contrasena"
              onClick={() => setVerContrasena((v) => !v)}
              aria-label={verContrasena ? 'Ocultar contraseña' : 'Ver contraseña'}
            >
              {verContrasena ? '🙈' : '👁️'}
            </button>
          </div>
        </label>
        <button type="button" className="crm-login__olvide" disabled={enviandoReset} onClick={olvideContrasena}>
          ¿Olvidaste tu contraseña?
        </button>
        {error && <p className="crm-login__error">{error}</p>}
        {aviso && <p className="crm-login__aviso">{aviso}</p>}
        <button type="submit" disabled={cargando}>{cargando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </div>
  )
}
