import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { useStorage } from '../hooks/useStorage.js'
import { CANJES_LEVELUP } from '../data/fidelizacion.js'
import { apiLogin, apiRegistrar } from '../api/auth.js'
import { guardarAuth, borrarAuth } from '../api/http.js'
import { crearBoleta, listarMisCompras } from '../services/boletas.js'
import { obtenerMiPerfil } from '../services/usuarios.js'

const SesionContext = createContext(null)

// Convierte el usuario del backend al formato que usa el front (conserva canjes e historial locales)
function aUsuarioFront(dto, previo = {}) {
  return {
    canjes: [],
    historialCompras: [],
    ...previo,
    ...dto,
    referidos: Array.from({ length: dto.cantidadReferidos || 0 }, (_, i) => `ref-${i}`),
  }
}

// Convierte las boletas del backend al historial que usa el front (reseñas y fidelización)
const aHistorial = (boletas) =>
  boletas.map((b) => ({
    productos: b.detalles.map((d) => ({ id: d.productoId, cantidad: d.cantidad })),
    total: b.total,
    fecha: b.fecha,
  }))

// Login y registro van contra el backend; canjes e historial siguen guardados en localStorage
export function SesionProvider({ children }) {
  const [usuarios, setUsuarios] = useStorage('levelup_usuarios', [])
  const [sesion, setSesion] = useStorage('levelup_sesion', null)

  const usuarioActual = useMemo(
    () => (sesion ? usuarios.find((u) => u.correo === sesion.correo) || null : null),
    [sesion, usuarios],
  )

    // Trae del backend las compras del usuario (GET /boletas/mis-compras) y las deja en su historial
  const cargarHistorial = useCallback(async (correo) => {
    try {
      const historialCompras = aHistorial(await listarMisCompras())
      setUsuarios((actual) => actual.map((u) => (u.correo === correo ? { ...u, historialCompras } : u)))
    } catch {
      // sin conexión o sesión vencida: se conserva el historial que ya había
    }
  }, [setUsuarios])

  // Al iniciar sesión, registrarse o recargar la página con sesión abierta
  const correoSesion = sesion?.correo
  useEffect(() => {
    if (correoSesion) cargarHistorial(correoSesion)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [correoSesion])

  // Crea la cuenta en el backend. Devuelve { ok, error?, usuario?, referente? }
  const registrar = useCallback(async (datos, codigoReferido = '') => {
    try {
      const r = await apiRegistrar({
        nombre: datos.nombre.trim(),
        apellidos: datos.apellidos.trim(),
        run: datos.run.trim(),
        correo: datos.correo.trim(),
        password: datos.password,
        fechaNacimiento: datos.fechaNacimiento,
        telefono: (datos.telefono || '').trim() || null,
        region: datos.region,
        comuna: datos.comuna,
        direccion: datos.direccion.trim(),
        codigoReferido: codigoReferido.trim() || null,
      })
      guardarAuth({ token: r.token, refreshToken: r.refreshToken })
      const usuario = aUsuarioFront(r.usuario)
      setUsuarios((actual) => [...actual.filter((u) => u.correo !== usuario.correo), usuario])
      setSesion({ correo: usuario.correo })
      return { ok: true, usuario, referente: r.conReferido ? {} : null }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }, [setUsuarios, setSesion])

  const iniciarSesion = useCallback(async (correo, password) => {
    try {
      const r = await apiLogin(correo.trim(), password)
      guardarAuth({ token: r.token, refreshToken: r.refreshToken })
      setUsuarios((actual) => {
        const previo = actual.find((u) => u.correo === r.usuario.correo)
        return [...actual.filter((u) => u.correo !== r.usuario.correo), aUsuarioFront(r.usuario, previo)]
      })
      setSesion({ correo: r.usuario.correo })
      return true
      } catch {
      return false
      }
  }, [setUsuarios, setSesion])

  const cerrarSesion = useCallback(() => { borrarAuth(); setSesion(null) }, [setSesion])

  const actualizarPerfil = useCallback((cambios) => {
    if (!sesion) return
    setUsuarios((actual) => actual.map((u) => (u.correo === sesion.correo ? { ...u, ...cambios } : u)))
  }, [sesion, setUsuarios])

  // Descuenta puntos y registra el canje. Devuelve el canje o null si no alcanzan los puntos.
  const canjear = useCallback((idCanje) => {
    const canje = CANJES_LEVELUP.find((c) => c.id === idCanje)
    if (!canje || !usuarioActual || usuarioActual.puntosLevelUp < canje.costo) return null
    setUsuarios((actual) => actual.map((u) =>
      u.correo === usuarioActual.correo
        ? {
            ...u,
            puntosLevelUp: u.puntosLevelUp - canje.costo,
            canjes: [...(u.canjes || []), { id: canje.id, nombre: canje.nombre, fecha: new Date().toISOString() }],
          }
        : u,
    ))
    return canje
  }, [usuarioActual, setUsuarios])

  // Registra la compra en el backend (POST /boletas). El servidor calcula total, descuento y puntos,
  // y descuenta el stock. Después se trae el perfil actualizado para que los puntos mostrados sean los reales.
    const registrarCompra = useCallback(async (lineas) => {
    if (!usuarioActual) throw new Error('Inicia sesión para comprar')
    const boleta = await crearBoleta(lineas)
    try {
      const perfil = await obtenerMiPerfil()
      setUsuarios((actual) => actual.map((u) => (u.correo === usuarioActual.correo ? aUsuarioFront(perfil, u) : u)))
    } catch {
      // si falla el refresco, los puntos se corrigen en el próximo inicio de sesión
    }
    await cargarHistorial(usuarioActual.correo)
    return boleta
  }, [usuarioActual, setUsuarios, cargarHistorial])

  const valor = { usuarios, usuarioActual, registrar, iniciarSesion, cerrarSesion, actualizarPerfil, canjear, registrarCompra }
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export function useSesion() {
  const ctx = useContext(SesionContext)
  if (!ctx) throw new Error('useSesion debe usarse dentro de <SesionProvider>')
  return ctx
}