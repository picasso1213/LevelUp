// Molécula: avisa mientras se cargan datos del backend o si la carga falló (con botón para reintentar).
// Si no hay nada que avisar, no dibuja nada.
function EstadoCatalogo({ cargando, error, onReintentar }) {
  if (cargando) return <p className="text-secondary" role="status">Cargando…</p>
  if (error) {
    return (
      <div className="estado-error" role="alert">
        {error}{' '}
        {onReintentar && <button type="button" className="btn btn-chico btn-outline-accent" onClick={onReintentar}>Reintentar</button>}
      </div>
    )
  }
  return null
}

export default EstadoCatalogo