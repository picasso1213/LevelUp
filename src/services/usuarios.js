import { apiFetch } from '../api/http.js'

// Perfil del usuario con sesión (cualquier rol)
export const obtenerMiPerfil = () => apiFetch('/usuarios/me')

export const actualizarMiPerfil = (cambios) => apiFetch('/usuarios/me', { metodo: 'PUT', cuerpo: cambios })

// -> { canje: { id, nombre, costo }, usuario }
export const canjearPuntos = (idCanje) => apiFetch('/usuarios/me/canjes', { metodo: 'POST', cuerpo: { idCanje } })

// Administración de usuarios (solo ADMIN)
export const listarUsuarios = () => apiFetch('/usuarios')

export const cambiarRol = (id, rol) => apiFetch(`/usuarios/${id}/rol`, { metodo: 'PUT', cuerpo: { rol } })

export const eliminarUsuario = (id) => apiFetch(`/usuarios/${id}`, { metodo: 'DELETE' })