import TarjetaProducto from '../molecules/TarjetaProducto.jsx'
import { calcularPromedio, resenasDeProducto } from '../../utils/resenas.js'

// Organismo: lista de tarjetas generada con map + key.
// Grilla responsiva con CSS Grid: 1 columna en móvil, 2 en tablet y 3 en escritorio.
function CatalogoProductos({ productos, resenas = [], onAgregar }) {
  if (productos.length === 0) {
    return (
      <div className="alerta mt-3" role="alert">
        No encontramos productos que coincidan con tu búsqueda. Prueba ajustando los filtros.
      </div>
    )
  }

  return (
    <div className="grilla">
      {productos.map((producto) => (
        <TarjetaProducto
          key={producto.id}
          producto={producto}
          promedio={calcularPromedio(resenas, producto.id)}
          cantidadResenas={resenasDeProducto(resenas, producto.id).length}
          onAgregar={onAgregar}
        />
      ))}
    </div>
  )
}

export default CatalogoProductos