import { useState } from 'react'
import Enlace from '../components/atoms/Enlace.jsx'
import { useParams } from 'react-router-dom'
import Precio from '../components/atoms/Precio.jsx'
import CatalogoProductos from '../components/organisms/CatalogoProductos.jsx'
import ResenasProducto from '../components/organisms/ResenasProducto.jsx'
import { useCarrito } from '../context/CarritoContext.jsx'
import EstadoCatalogo from '../components/molecules/EstadoCatalogo.jsx'
import { useProductos } from '../context/ProductosContext.jsx'
import { useResenas } from '../context/ResenasContext.jsx'

function DetalleProducto() {
  const { id } = useParams() // useParams: lee :id de /productos/:id
  const { productos, agregar } = useCarrito()
  const { cargando, error, recargar } = useProductos()
  const { resenas } = useResenas()
  const [cantidad, setCantidad] = useState(1)

  const producto = productos.find((p) => p.id === Number(id))
    // Mientras llega el catálogo (o si falló) no se puede decir que el producto no existe
  if (!producto && (cargando || error)) {
    return (
      <div className="contenedor panel">
        <EstadoCatalogo cargando={cargando} error={error} onReintentar={recargar} />
      </div>
    )
  }

  if (!producto) {
  return (
    <div className="contenedor panel">
      <div className="alerta" role="alert">No encontramos ese producto. <Enlace pagina="productos">Vuelve al catálogo</Enlace>.</div>
    </div>
   )
 }

  const relacionados = productos.filter((p) => p.categoria === producto.categoria && p.id !== producto.id)
  const agotado = producto.stock <= 0

  return (
  <section className="panel">
    <div className="contenedor">
      <p className="breadcrumb-detalle">
        <Enlace pagina="inicio">Home</Enlace> &gt; <Enlace pagina="productos">Productos</Enlace> &gt; <span>{producto.nombre}</span>
      </p>

      <div className="split split-md mb-5">
        <div>
          <img src={producto.imagen} alt={producto.nombre} className="detalle-imagen" />
        </div>
        <div>
          <span className="categoria">{producto.categoria}</span>
          <h1>{producto.nombre}</h1>
          <Precio valor={producto.precio} className="detalle-precio" />
          <p className="detalle-descripcion">{producto.descripcion}</p>
          <p className="text-secondary">{agotado ? 'Sin stock' : `Stock disponible: ${producto.stock}`}</p>

          <div className="detalle-compra">
            <div>
              <label htmlFor="detalle-cantidad" className="form-label">Cantidad</label>
              <select id="detalle-cantidad" className="form-select detalle-cantidad-select" value={cantidad} disabled={agotado}
                onChange={(e) => setCantidad(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].filter((n) => n <= Math.max(producto.stock, 1)).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <button type="button" className="btn btn-accent-green" disabled={agotado} onClick={() => agregar(producto.id, cantidad)}>
              Añadir al carrito
            </button>
          </div>
        </div>
      </div>

      <ResenasProducto producto={producto} />

      {relacionados.length > 0 && (
        <div className="mt-5">
          <h2>Productos relacionados</h2>
          <CatalogoProductos productos={relacionados} resenas={resenas} onAgregar={agregar} />
        </div>
      )}
    </div>
  </section>
 )
}

export default DetalleProducto
