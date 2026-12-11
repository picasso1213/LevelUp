const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8082/api/v1'
const CLAVE = 'levelup_auth'

export function leerAuth() {
  try { return JSON.parse(localStorage.getItem(CLAVE)) } catch { return null }
}
export function guardarAuth(auth) { localStorage.setItem(CLAVE, JSON.stringify(auth)) }
export function borrarAuth() { localStorage.removeItem(CLAVE) }

export class ApiError extends Error {
  constructor(status, mensaje, datos = null) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.datos = datos
    this.campos = datos?.campos ?? {} // errores por campo: { correo: '...' }
  }
}

async function llamar(ruta, { metodo = 'GET', cuerpo, token } = {}) {
  let res
  try {
    res = await fetch(BASE + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    })
  } catch {
    // fetch solo rechaza cuando no hay respuesta: backend apagado, URL incorrecta o CORS
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa que el backend esté encendido.')
  }
  const datos = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, datos?.error || 'Error del servidor', datos)
  return datos
}

// Renovación del token: una sola petición a la vez aunque fallen varias llamadas juntas
let renovando = null
export function renovarToken() {
  const auth = leerAuth()
  if (!auth?.refreshToken) return Promise.reject(new ApiError(401, 'Sin sesión'))
  if (!renovando) {
    renovando = llamar('/auth/refresh', { metodo: 'POST', cuerpo: { refreshToken: auth.refreshToken } })
      .then((r) => { guardarAuth({ token: r.token, refreshToken: r.refreshToken }); return r })
      .finally(() => { renovando = null })
  }
  return renovando
}

// Llama a la API con el token. Si responde 401, renueva el token y reintenta una vez.
export async function apiFetch(ruta, opciones = {}) {
  const auth = leerAuth()
  try {
    return await llamar(ruta, { ...opciones, token: auth?.token })
  } catch (e) {
    if (e.status === 401 && auth?.refreshToken) {
      try {
        const r = await renovarToken()
        return await llamar(ruta, { ...opciones, token: r.token })
      } catch (e2) {
        borrarAuth()
        throw e2
      }
    }
    throw e
  }
}