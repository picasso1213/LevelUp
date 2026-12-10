import { apiFetch } from './http.js'

export const apiLogin = (correo, password) =>
  apiFetch('/auth/login', { metodo: 'POST', cuerpo: { correo, password } })

export const apiRegistrar = (datos) =>
  apiFetch('/auth/register', { metodo: 'POST', cuerpo: datos })