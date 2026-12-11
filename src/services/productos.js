import { apiFetch } from '../api/http.js'

// Capa de servicios: el único archivo que sabe que los productos viven en /productos.
// apiFetch devuelve directamente el JSON de la respuesta.

// Catálogo (público): GET /productos  ·  GET /productos?categoria=Mouses
export function listarProductos(categoria) {
  const consulta = categoria ? `?categoria=${encodeURIComponent(categoria)}` : ''
  return apiFetch(`/productos${consulta}`)
}

export const obtenerProducto = (id) => apiFetch(`/productos/${id}`)

export const listarCategorias = () => apiFetch('/categorias')

// Gestión (solo ADMIN): el backend rechaza con 403 a cualquier otro rol
export const crearProducto = (datos) => apiFetch('/productos', { metodo: 'POST', cuerpo: datos })

export const actualizarProducto = (id, datos) => apiFetch(`/productos/${id}`, { metodo: 'PUT', cuerpo: datos })

// DELETE responde 204 (sin cuerpo): apiFetch devuelve null
export const eliminarProducto = (id) => apiFetch(`/productos/${id}`, { metodo: 'DELETE' })