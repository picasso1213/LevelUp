import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'
import { vi } from 'vitest'
import { crearApiFalsa } from './apiFalsa.js'

// Usuario de ejemplo con todos los campos que guarda SesionContext.registrar
export const crearUsuario = (cambios = {}) => ({
  nombre: 'Ana',
  apellidos: 'Pérez',
  run: '123456785',
  correo: 'ana@gmail.com',
  password: '1234',
  fechaNacimiento: '2000-01-01',
  telefono: '',
  region: 'Valparaíso',
  comuna: 'Viña del Mar',
  direccion: 'Calle 1 #123',
  esDuoc: false,
  descuento: 0,
  preferencias: [],
  codigoReferido: 'AP1234',
  referidoPor: null,
  referidos: [],
  puntosLevelUp: 0,
  canjes: [],
  historialCompras: [],
  fechaRegistro: '2026-01-01T00:00:00.000Z',
  ...cambios,
})

// Boleta de ejemplo con la forma de BoletaDto
export const crearBoleta = (cambios = {}) => ({
  id: 1, fecha: '2026-11-10T12:00:00', usuarioId: 1, usuarioNombre: 'Ana Pérez', usuarioCorreo: 'ana@gmail.com',
  subtotal: 49990, descuento: 0, total: 49990, puntosGanados: 49,
  detalles: [{ productoId: 5, productoNombre: 'Mouse Logitech G502 HERO', cantidad: 1, precioUnitario: 49990, subtotal: 49990 }],
  ...cambios,
})

// Abre la aplicación completa en una ruta. "datos" precarga el localStorage (usuarios, sesión, carrito y reseñas)
// y el backend falso ("usuarios" y "boletas" son los que existen en el "servidor"). Devuelve { api } para inspeccionarlo.
export function abrirApp(ruta = '/', datos = {}) {
  const claves = {
    usuarios: 'levelup_usuarios',
    sesion: 'levelup_sesion',
    carrito: 'levelup_carrito',
    resenas: 'levelup_resenas',
  }
  Object.entries(claves).forEach(([campo, clave]) => {
    if (datos[campo] !== undefined) window.localStorage.setItem(clave, JSON.stringify(datos[campo]))
  })
  // Con sesión precargada también hay tokens guardados, como después de un login real
  if (datos.sesion) {
    window.localStorage.setItem('levelup_auth', JSON.stringify({ token: `tok:${datos.sesion.correo}`, refreshToken: `ref:${datos.sesion.correo}` }))
  }
  // Si el test ya instaló su propio fetch simulado (mockApi), se respeta
  const api = vi.isMockFunction(globalThis.fetch)
    ? null
        : crearApiFalsa({
        usuarios: (datos.usuarios || []).map((u) => ({ ...u })),
        boletas: datos.boletas || [],
        primeraPeticionFalla: datos.primeraPeticionFalla,
      })
  const vista = render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )
  return { ...vista, api }
}

// Atajo: usuario con sesión iniciada (extra: datos adicionales, por ejemplo { boletas: [...] })
export const conSesion = (usuario, extra = {}) => ({ usuarios: [usuario], sesion: { correo: usuario.correo }, ...extra })

// Simula el backend. "usuarios" son los que existen en el "servidor" (con su password).
// Responde a /auth/login, /auth/register y /auth/refresh como lo haría la API real.
export function mockApi({ usuarios = [] } = {}) {
  const cuentas = [...usuarios]
  const aDto = (u) => {
    const { password, ...resto } = u
    return { ...resto, rol: u.rol || 'CLIENTE', cantidadReferidos: (u.referidos || []).length }
  }
  const json = (status, cuerpo) =>
    Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(cuerpo) })

  const fetchSimulado = vi.fn((url, opciones = {}) => {
    const cuerpo = opciones.body ? JSON.parse(opciones.body) : {}
    if (url.endsWith('/auth/login')) {
      const u = cuentas.find(
        (c) => c.correo.toLowerCase() === cuerpo.correo.toLowerCase() && c.password === cuerpo.password,
      )
      if (!u) return json(401, { status: 401, error: 'Correo o contraseña incorrectos.' })
      return json(200, { token: 't', refreshToken: 'r', usuario: aDto(u), conReferido: false })
    }
    if (url.endsWith('/auth/register')) {
      if (cuentas.some((c) => c.correo.toLowerCase() === cuerpo.correo.toLowerCase())) {
        return json(409, { status: 409, error: 'Ya existe una cuenta registrada con ese correo.' })
      }
      let referente = null
      if (cuerpo.codigoReferido) {
        referente = cuentas.find((c) => c.codigoReferido === cuerpo.codigoReferido.toUpperCase())
        if (!referente) return json(400, { status: 400, error: 'Ese código de referido no existe.' })
      }
      const esDuoc = /@(profesor\.)?duoc\.cl$/i.test(cuerpo.correo)
      const nuevo = {
        ...cuerpo, id: cuentas.length + 1, rol: 'CLIENTE', esDuoc, descuento: esDuoc ? 20 : 0,
        preferencias: [], codigoReferido: 'NU1234', referidoPor: referente?.correo || null,
        referidos: [], puntosLevelUp: referente ? 20 : 0,
      }
      cuentas.push(nuevo)
      return json(201, { token: 't', refreshToken: 'r', usuario: aDto(nuevo), conReferido: Boolean(referente) })
    }
    return json(404, { error: 'No encontrado' })
  })
  vi.stubGlobal('fetch', fetchSimulado)
  return fetchSimulado
}