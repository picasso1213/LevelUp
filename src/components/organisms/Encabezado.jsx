import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { rutaDe } from '../../utils/rutas.js'

// Organismo: barra de navegación responsiva (se colapsa en "hamburguesa" bajo 992px).
// Todo llega por props: cantidadCarrito, haySesion y onCerrarSesion (los eventos suben).
// Los enlaces son <NavLink>: React Router marca solo cuál es la página activa.
function Encabezado({ cantidadCarrito, haySesion, esAdmin = false, onCerrarSesion }) {
  const [abierto, setAbierto] = useState(false)
  const cerrar = () => setAbierto(false)

  const item = (pagina, texto, claseExtra = '') => (
    <NavLink
      to={rutaDe(pagina)}
      end={pagina === 'inicio'}
      className={`nav-link ${claseExtra}`.trim()}
      onClick={cerrar}
    >
      {texto}
    </NavLink>
  )

  return (
    <header>
      <nav className="navbar navbar-dark" aria-label="Principal">
        <div className="barra-contenedor">
          <Link className="navbar-brand" to="/" onClick={cerrar}>
            <svg className="brand-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="2" y="8" width="20" height="10" rx="5" stroke="currentColor" strokeWidth="2" />
              <circle cx="7" cy="13" r="1.4" fill="currentColor" />
              <circle cx="17" cy="12" r="1.2" fill="currentColor" />
              <circle cx="19" cy="14" r="1.2" fill="currentColor" />
            </svg>
            {' '}LEVEL-UP <span className="brand-accent">GAMER</span>
          </Link>

          <button
            type="button"
            className="barra-toggle"
            aria-controls="menu-principal"
            aria-expanded={abierto}
            aria-label="Abrir menú"
            onClick={() => setAbierto(!abierto)}
          >
            ☰
          </button>

          <div id="menu-principal" className={`barra-menu navbar-nav${abierto ? ' abierto' : ''}`}>
            {item('inicio', 'Inicio')}
            {item('productos', 'Productos')}
            {item('nosotros', 'Nosotros')}
            {item('blog', 'Blog')}
            {item('contacto', 'Contacto')}

            {haySesion ? (
              <>
                {item('perfil', 'Mi perfil')}
                {esAdmin && <NavLink to="/admin" className="nav-link" onClick={cerrar}>Admin</NavLink>}
                <button
                  type="button"
                  className="nav-link nav-link-logout"
                  onClick={() => { cerrar(); onCerrarSesion() }}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              item('login', 'Iniciar sesión')
            )}

            {item('carrito', <>🛒 Carrito (<span>{cantidadCarrito}</span>)</>, 'cart-link')}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Encabezado