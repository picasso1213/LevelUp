import EnlaceBoton from '../components/atoms/EnlaceBoton.jsx'

// Se muestra cuando la URL no coincide con ninguna ruta (ruta comodín "*")
function NoEncontrado() {
  return (
    <section className="panel">
      <div className="contenedor text-center">
        <h1>404 · Página no encontrada</h1>
        <p className="text-secondary">La dirección que buscas no existe.</p>
        <EnlaceBoton pagina="inicio">Volver al inicio</EnlaceBoton>
      </div>
    </section>
  )
}

export default NoEncontrado