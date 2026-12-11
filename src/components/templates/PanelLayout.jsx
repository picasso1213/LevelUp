import { NavLink, Outlet } from 'react-router-dom'
import { useSesion } from '../../context/SesionContext.jsx'

const claseTab = ({ isActive }) => `panel-tab${isActive ? ' activo' : ''}`

// Plantilla del panel de gestión: pestañas según el rol. ADMIN ve las tres; VENDEDOR solo productos y órdenes.
function PanelLayout() {
  const { usuarioActual } = useSesion()
  const esAdmin = usuarioActual?.rol === 'ADMIN'

  return (
    <section className="panel contenedor">
      <h1>Panel de gestión</h1>
      <p className="text-secondary">Sesión como {esAdmin ? 'administrador' : 'vendedor'}.</p>
      <nav aria-label="Secciones del panel">
        <ul className="panel-tabs">
          <li><NavLink className={claseTab} to="/panel/productos">Productos</NavLink></li>
          <li><NavLink className={claseTab} to="/panel/ordenes">Órdenes</NavLink></li>
          {esAdmin && <li><NavLink className={claseTab} to="/panel/usuarios">Usuarios</NavLink></li>}
        </ul>
      </nav>
      <Outlet />
    </section>
  )
}

export default PanelLayout