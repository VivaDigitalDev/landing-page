import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, Outlet, useOutletContext } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { escucharClientes } from '../lib/data.js'
import Piezas from './Piezas.jsx'
import PiezaForm from './PiezaForm.jsx'
import PiezaDetalle from './PiezaDetalle.jsx'
import Solicitudes from './Solicitudes.jsx'
import CalendarioAdmin from './CalendarioAdmin.jsx'
import FeedAdmin from './FeedAdmin.jsx'
import Clientes from './Clientes.jsx'

function Layout({ clientes, clientId, setClientId }) {
  const { logout } = useAuth()
  const [menuAbierto, setMenuAbierto] = useState(false)
  return (
    <div className="crm">
      <header className="crm__topbar">
        <div className="crm__brand">*VIVA <span>CRM</span></div>
        {/* Solo aparece en mobile (ver crm.css): ahí el selector de cliente y "Salir"
            se esconden detrás de este botón en vez de sumar su propia fila fija. */}
        <button
          type="button"
          className="crm__topbar-toggle"
          aria-expanded={menuAbierto}
          aria-controls="crm-topbar-extra"
          aria-label="Más opciones"
          onClick={() => setMenuAbierto((v) => !v)}
        >
          ⋯
        </button>
        <nav className="crm__nav">
          <NavLink to="/" end>Piezas</NavLink>
          <NavLink to="/solicitudes">Solicitudes</NavLink>
          <NavLink to="/calendario">Calendario</NavLink>
          <NavLink to="/feed">Feed</NavLink>
          <NavLink to="/clientes">Clientes</NavLink>
        </nav>
        <div id="crm-topbar-extra" className={`crm__topbar-extra${menuAbierto ? ' crm__topbar-extra--abierto' : ''}`}>
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="crm__selector-cliente">
            <option value="">Todos los clientes</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button className="crm__logout" onClick={logout}>Salir</button>
        </div>
      </header>
      <main className="crm__main">
        <Outlet context={{ clientes, clientId }} />
      </main>
    </div>
  )
}

export function useAdminContext() {
  return useOutletContext()
}

export default function AdminShell() {
  const [clientes, setClientes] = useState([])
  const [clientId, setClientId] = useState('')

  useEffect(() => escucharClientes(setClientes), [])

  return (
    <Routes>
      <Route element={<Layout clientes={clientes} clientId={clientId} setClientId={setClientId} />}>
        <Route index element={<Piezas />} />
        <Route path="piezas/nueva" element={<PiezaForm />} />
        <Route path="piezas/:id" element={<PiezaDetalle />} />
        <Route path="piezas/:id/editar" element={<PiezaForm />} />
        <Route path="solicitudes" element={<Solicitudes />} />
        <Route path="calendario" element={<CalendarioAdmin />} />
        <Route path="feed" element={<FeedAdmin />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
