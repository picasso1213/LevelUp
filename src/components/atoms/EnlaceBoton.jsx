import Enlace from './Enlace.jsx'

function EnlaceBoton({ pagina, params, variant = 'accent-blue', className = '', children }) {
  return (
    <Enlace pagina={pagina} params={params} className={`btn btn-${variant} ${className}`.trim()}>
      {children}
    </Enlace>
  )
}

export default EnlaceBoton
