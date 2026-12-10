import { useEffect, useState } from 'react'
import { apiFetch } from '../api/http.js'

function Admin() {
  const [usuarios, setUsuarios] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    apiFetch('/usuarios')
      .then((datos) => { if (activo) setUsuarios(datos) })
      .catch((e) => { if (activo) setError(e.message) })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [])

  return (
    <section className="panel">
      <div className="contenedor">
        <h1>Panel de administración</h1>
        {cargando && <p className="text-secondary" role="status">Cargando usuarios...</p>}
        {error && <div className="alerta alerta-error" role="alert">{error}</div>}
        {!cargando && !error && (
          <>
            <p className="text-secondary">Usuarios registrados: {usuarios.length}</p>
            <div className="tabla-scroll">
              <table className="tabla">
                <thead>
                  <tr><th scope="col">Nombre</th><th scope="col">Correo</th><th scope="col">Rol</th></tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id}>
                      <td>{u.nombre} {u.apellidos}</td>
                      <td>{u.correo}</td>
                      <td>{u.rol}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default Admin