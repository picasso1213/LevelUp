import { describe, it, expect, vi } from 'vitest'
import { apiFetch, guardarAuth, leerAuth } from './http.js'

const resp = (status, cuerpo) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(cuerpo) })

describe('apiFetch (token y renovación)', () => {
  it('envía el token guardado en el encabezado Authorization', async () => {
    guardarAuth({ token: 'abc', refreshToken: 'r1' })
    const sim = vi.fn(() => resp(200, { ok: true }))
    vi.stubGlobal('fetch', sim)

    await apiFetch('/usuarios')

    expect(sim.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  it('ante un 401 renueva el token, guarda el par nuevo y reintenta', async () => {
    guardarAuth({ token: 'viejo', refreshToken: 'r1' })
    const sim = vi.fn((url, op) => {
      if (url.endsWith('/auth/refresh')) return resp(200, { token: 'nuevo', refreshToken: 'r2' })
      return op.headers.Authorization === 'Bearer nuevo' ? resp(200, [1, 2]) : resp(401, { error: 'vencido' })
    })
    vi.stubGlobal('fetch', sim)

    const datos = await apiFetch('/usuarios')

    expect(datos).toEqual([1, 2])
    expect(leerAuth()).toEqual({ token: 'nuevo', refreshToken: 'r2' })
    expect(sim).toHaveBeenCalledTimes(3) // 401 + refresh + reintento
  })

  it('si el refresh token también falla, borra la sesión y lanza el error', async () => {
    guardarAuth({ token: 'viejo', refreshToken: 'vencido' })
    vi.stubGlobal('fetch', vi.fn(() => resp(401, { error: 'Sesión inválida' })))

    await expect(apiFetch('/usuarios')).rejects.toMatchObject({ status: 401 })
    expect(leerAuth()).toBeNull()
  })

  it('sin refresh token guardado no intenta renovar', async () => {
    const sim = vi.fn(() => resp(401, { error: 'Debes iniciar sesión' }))
    vi.stubGlobal('fetch', sim)

    await expect(apiFetch('/usuarios')).rejects.toMatchObject({ status: 401 })
    expect(sim).toHaveBeenCalledTimes(1)
  })

  it('un error distinto de 401 se propaga con el mensaje del servidor', async () => {
    guardarAuth({ token: 't', refreshToken: 'r' })
    vi.stubGlobal('fetch', vi.fn(() => resp(500, { error: 'Fallo del servidor' })))

    await expect(apiFetch('/usuarios')).rejects.toMatchObject({ status: 500, message: 'Fallo del servidor' })
  })

  it('varias llamadas simultáneas con 401 comparten una sola renovación', async () => {
    guardarAuth({ token: 'viejo', refreshToken: 'r1' })
    const sim = vi.fn((url, op) => {
      if (url.endsWith('/auth/refresh')) return resp(200, { token: 'nuevo', refreshToken: 'r2' })
      return op.headers.Authorization === 'Bearer nuevo' ? resp(200, []) : resp(401, { error: 'vencido' })
    })
    vi.stubGlobal('fetch', sim)

    await Promise.all([apiFetch('/usuarios'), apiFetch('/usuarios')])

    const renovaciones = sim.mock.calls.filter(([url]) => url.endsWith('/auth/refresh'))
    expect(renovaciones).toHaveLength(1)
  })
})