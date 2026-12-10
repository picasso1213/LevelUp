import { createContext, useCallback, useContext, useMemo } from 'react'
import { useStorage } from '../hooks/useStorage.js'
import { CANJES_LEVELUP } from '../data/fidelizacion.js'
import { apiLogin, apiRegistrar } from '../api/auth.js'
import { guardarAuth, borrarAuth } from '../api/http.js'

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

// Login y registro van contra el backend; canjes e historial siguen guardados en localStorage
export function SesionProvider({ children }) {
  const [usuarios, setUsuarios] = useStorage('levelup_usuarios', [])
  const [sesion, setSesion] = useStorage('levelup_sesion', null)

  const usuarioActual = useMemo(
    () => (sesion ? usuarios.find((u) => u.correo === sesion.correo) || null : null),
    [sesion, usuarios],
  )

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
    } catch (e) {
      console.error('Error de login:', e)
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

  // Registra la compra en el historial y suma los puntos ganados
  const registrarCompra = useCallback((lineas, total, puntos) => {
    if (!usuarioActual) return
    setUsuarios((actual) => actual.map((u) =>
      u.correo === usuarioActual.correo
        ? {
            ...u,
            puntosLevelUp: u.puntosLevelUp + puntos,
            historialCompras: [
              ...(u.historialCompras || []),
              { productos: lineas.map((l) => ({ id: l.id, cantidad: l.cantidad })), total, fecha: new Date().toISOString() },
            ],
          }
        : u,
    ))
  }, [usuarioActual, setUsuarios])

  const valor = { usuarios, usuarioActual, registrar, iniciarSesion, cerrarSesion, actualizarPerfil, canjear, registrarCompra }
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export function useSesion() {
  const ctx = useContext(SesionContext)
  if (!ctx) throw new Error('useSesion debe usarse dentro de <SesionProvider>')
  return ctx
}