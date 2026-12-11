import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'

// Ruta protegida: sin sesión redirige a /login y recuerda a qué página se quería entrar (state.desde).
// Si se indica `rolesPermitidos`, además exige que el rol del usuario esté en esa lista;
// si no lo está, muestra un aviso de "sin permiso" (el backend también responde 403 a esas peticiones).
// `replace` evita que el botón "Atrás" vuelva a la página protegida.
function RutaPrivada({ autenticado, rol, rolesPermitidos }) {
  const ubicacion = useLocation()
  if (!autenticado) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  if (rolesPermitidos && !rolesPermitidos.includes(rol)) {
    return (
      <section className="panel contenedor">
        <div className="estado-error" role="alert">No tienes permiso para ver esta página.</div>
        <p><Link to="/">Volver al inicio</Link></p>
      </section>
    )
  }
  return <Outlet />
}

export default RutaPrivada