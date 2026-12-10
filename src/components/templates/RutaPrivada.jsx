import { Navigate, Outlet, useLocation } from 'react-router-dom'

// Ruta protegida: sin sesión redirige a /login y recuerda a qué página se quería entrar (state.desde).
// Si se indica `rolesPermitidos`, además exige que el rol del usuario esté en esa lista.
// `replace` evita que el botón "Atrás" vuelva a la página protegida.
function RutaPrivada({ autenticado, rol, rolesPermitidos }) {
  const ubicacion = useLocation()
  if (!autenticado) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  if (rolesPermitidos && !rolesPermitidos.includes(rol)) return <Navigate to="/" replace />
  return <Outlet />
}

export default RutaPrivada