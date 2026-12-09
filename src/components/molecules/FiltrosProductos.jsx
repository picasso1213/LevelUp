// Molécula: formulario CONTROLADO. Los valores vienen por props y cada cambio sube con onCambiar.
function FiltrosProductos({ filtros, categorias, onCambiar, onLimpiar }) {
  const cambiar = (campo) => (e) => onCambiar({ ...filtros, [campo]: e.target.value })

  return (
    <form className="filtros-productos" noValidate onSubmit={(e) => e.preventDefault()} aria-label="Filtros de productos">
      <div className="filtros-fila">
        <div className="filtro-ancho">
          <label htmlFor="filtro-busqueda" className="form-label">Buscar</label>
          <input id="filtro-busqueda" className="form-control" type="search" placeholder="Nombre del producto..."
            value={filtros.busqueda} onChange={cambiar('busqueda')} />
        </div>
        <div>
          <label htmlFor="filtro-categoria" className="form-label">Categoría</label>
          <select id="filtro-categoria" className="form-select" value={filtros.categoria} onChange={cambiar('categoria')}>
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-precio-min" className="form-label">Precio mín.</label>
          <input id="filtro-precio-min" className="form-control" type="number" min="0" placeholder="$0"
            value={filtros.precioMin} onChange={cambiar('precioMin')} />
        </div>
        <div>
          <label htmlFor="filtro-precio-max" className="form-label">Precio máx.</label>
          <input id="filtro-precio-max" className="form-control" type="number" min="0" placeholder="Sin límite"
            value={filtros.precioMax} onChange={cambiar('precioMax')} />
        </div>
        <div className="filtro-boton">
          <button type="button" className="btn btn-outline-accent" onClick={onLimpiar}>Limpiar</button>
        </div>
      </div>

      <div className="filtros-fila mt-1">
        <div className="form-check">
          <input
            type="checkbox" id="filtro-stock" className="form-check-input"
            checked={filtros.soloStock}
            onChange={(e) => onCambiar({ ...filtros, soloStock: e.target.checked })}
          />
          <label htmlFor="filtro-stock" className="form-check-label">Solo con stock disponible</label>
        </div>
        <div className="filtro-fin">
          <label htmlFor="filtro-orden" className="form-label">Ordenar por</label>
          <select id="filtro-orden" className="form-select" value={filtros.orden} onChange={cambiar('orden')}>
            <option value="relevancia">Relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="nombre-asc">Nombre: A-Z</option>
            <option value="nombre-desc">Nombre: Z-A</option>
          </select>
        </div>
      </div>
    </form>
  )
}

export default FiltrosProductos