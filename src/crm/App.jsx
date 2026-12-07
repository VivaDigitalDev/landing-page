import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import Login from './pages/Login.jsx'
import AdminShell from './admin/AdminShell.jsx'
import ClienteShell from './client/ClienteShell.jsx'

export default function App() {
  const { loading, user, esAdmin, clientId, perfil } = useAuth()

  if (loading) return <div className="crm-loading">Cargando…</div>
  if (!user) return <Login />
  if (!perfil) {
    return (
      <div className="crm-loading">
        Tu usuario no tiene un perfil asignado todavía en el CRM. Avisale a Vicky.
      </div>
    )
  }

  if (esAdmin) return <AdminShell />
  if (clientId) return <ClienteShell />
  return <Navigate to="/" replace />
}
