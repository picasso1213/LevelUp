import { useSesion } from '../context/SesionContext.jsx'

function Admin() {
  const { usuarios } = useSesion()
  return (
    <section className="panel">
      <div className="contenedor">
        <h1>Panel de administración</h1>
        <p className="text-secondary">Usuarios registrados: {usuarios.length}</p>
        <div className="tabla-scroll">
          <table className="tabla">
            <thead>
              <tr><th scope="col">Nombre</th><th scope="col">Correo</th><th scope="col">Rol</th></tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.correo}>
                  <td>{u.nombre} {u.apellidos}</td>
                  <td>{u.correo}</td>
                  <td>{u.rol || 'CLIENTE'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default Admin