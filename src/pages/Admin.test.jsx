import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { abrirApp, crearUsuario, conSesion } from '../test/utils.jsx'

const resp = (status, cuerpo) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(cuerpo) })

describe('<Admin /> (panel solo para administradores)', () => {
  it('un ADMIN ve la tabla de usuarios que entrega la API', async () => {
    vi.stubGlobal('fetch', vi.fn(() => resp(200, [
      { id: 1, nombre: 'Admin', apellidos: 'Level-Up', correo: 'admin@levelup.cl', rol: 'ADMIN' },
      { id: 2, nombre: 'Cliente', apellidos: 'Demo', correo: 'cliente@gmail.com', rol: 'CLIENTE' },
    ])))
    abrirApp('/admin', conSesion(crearUsuario({ rol: 'ADMIN' })))

    expect(await screen.findByText('cliente@gmail.com')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Panel de administración' })).toBeInTheDocument()
    expect(screen.getByText('Usuarios registrados: 2')).toBeInTheDocument()
  })

  it('si la API falla muestra el error', async () => {
    vi.stubGlobal('fetch', vi.fn(() => resp(500, { error: 'Fallo del servidor' })))
    abrirApp('/admin', conSesion(crearUsuario({ rol: 'ADMIN' })))

    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo del servidor')
  })

  it('un CLIENTE no entra: vuelve al inicio y no consulta la API', () => {
    const sim = vi.fn()
    vi.stubGlobal('fetch', sim)
    abrirApp('/admin', conSesion(crearUsuario({ rol: 'CLIENTE' })))

    expect(screen.queryByRole('heading', { name: 'Panel de administración' })).not.toBeInTheDocument()
    expect(sim).not.toHaveBeenCalled()
  })

    it('el menú muestra el enlace Admin solo al administrador', () => {
    vi.stubGlobal('fetch', vi.fn(() => resp(200, [])))
    abrirApp('/', conSesion(crearUsuario({ rol: 'ADMIN' })))
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument()
  })

  it('sin sesión redirige al login', () => {
    abrirApp('/admin')
    expect(screen.getByRole('heading', { name: 'Inicio de sesión' })).toBeInTheDocument()
  })
})