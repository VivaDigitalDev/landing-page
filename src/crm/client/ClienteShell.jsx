import { NavLink, Navigate, Route, Routes, Outlet, useOutletContext } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import MisPiezas from './MisPiezas.jsx'
import PiezaDetalleCliente from './PiezaDetalleCliente.jsx'
import NuevaSolicitud from './NuevaSolicitud.jsx'
import CalendarioCliente from './CalendarioCliente.jsx'
import FeedCliente from './FeedCliente.jsx'

function Layout() {
  const { logout, clientId, perfil } = useAuth()
  return (
    <div className="crm">
      <header className="crm__topbar">
        <div className="crm__brand">*VIVA <span>{perfil?.clientName || 'Contenido'}</span></div>
        <nav className="crm__nav">
          <NavLink to="/" end>Mis piezas</NavLink>
          <NavLink to="/calendario">Calendario</NavLink>
          <NavLink to="/feed">Feed</NavLink>
          <NavLink to="/pedir">Pedir algo</NavLink>
        </nav>
        <button className="crm__logout" onClick={logout}>Salir</button>
      </header>
      <main className="crm__main">
        <Outlet context={{ clientId }} />
      </main>
    </div>
  )
}

export function useClienteContext() {
  return useOutletContext()
}

export default function ClienteShell() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<MisPiezas />} />
        <Route path="piezas/:id" element={<PiezaDetalleCliente />} />
        <Route path="calendario" element={<CalendarioCliente />} />
        <Route path="feed" element={<FeedCliente />} />
        <Route path="pedir" element={<NuevaSolicitud />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
