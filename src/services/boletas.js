import { apiFetch } from '../api/http.js'

// Compra: POST /boletas con [{ id, cantidad }] (las líneas del carrito). El precio no viaja:
// el servidor lo busca, calcula descuento, total y puntos, y descuenta el stock.
export function crearBoleta(lineas) {
  const items = lineas.map((l) => ({ productoId: l.id, cantidad: l.cantidad }))
  return apiFetch('/boletas', { metodo: 'POST', cuerpo: { items } })
}

export const listarMisCompras = () => apiFetch('/boletas/mis-compras')

// Órdenes de todos los clientes (ADMIN y VENDEDOR)
export const listarBoletas = () => apiFetch('/boletas')

export const obtenerBoleta = (id) => apiFetch(`/boletas/${id}`)