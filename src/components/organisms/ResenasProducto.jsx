import { useState } from 'react'
import Enlace from '../atoms/Enlace.jsx'
import Estrellas from '../atoms/Estrellas.jsx'
import ItemResena from '../molecules/ItemResena.jsx'
import { useResenas } from '../../context/ResenasContext.jsx'
import { useSesion } from '../../context/SesionContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { calcularPromedio, resenasDeProducto, usuarioComproProducto } from '../../utils/resenas.js'

// Organismo: resumen, lista y formulario de reseñas. El formulario solo aparece si el usuario
// inició sesión, compró el producto y aún no lo reseñó (renderizado condicional).
function ResenasProducto({ producto }) {
  const { resenas, agregarResena } = useResenas()
  const { usuarioActual } = useSesion()
  const { mostrarToast } = useToast()
  const [calificacion, setCalificacion] = useState('')
  const [comentario, setComentario] = useState('')

  const lista = resenasDeProducto(resenas, producto.id)
    .slice()
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
  const promedio = calcularPromedio(resenas, producto.id)

  function publicar(e) {
    e.preventDefault()
    if (!Number(calificacion) || !comentario.trim()) return
    agregarResena({
      productoId: producto.id,
      correoUsuario: usuarioActual.correo,
      nombreUsuario: `${usuarioActual.nombre} ${usuarioActual.apellidos.charAt(0)}.`,
      calificacion: Number(calificacion),
      comentario: comentario.trim(),
    })
    setCalificacion('')
    setComentario('')
    mostrarToast('¡Gracias por tu reseña!')
  }

  function formulario() {
    if (!usuarioActual) {
      return <p className="text-secondary">Debes <Enlace pagina="login">iniciar sesión</Enlace> para dejar una reseña.</p>
    }
    if (!usuarioComproProducto(usuarioActual, producto.id)) {
      return <p className="text-secondary">Solo los clientes que compraron este producto pueden dejar una reseña.</p>
    }
    if (lista.some((r) => r.correoUsuario === usuarioActual.correo)) {
      return <p className="text-secondary">Ya dejaste una reseña para este producto. ¡Gracias por tu opinión!</p>
    }
    return (
      <Form className="auth-card" noValidate onSubmit={publicar}>
        <h3 className="auth-card-titulo">Deja tu reseña</h3>
        <Form.Group className="mb-3" controlId="resena-calificacion">
          <Form.Label>Calificación</Form.Label>
          <Form.Select value={calificacion} onChange={(e) => setCalificacion(e.target.value)} required>
            <option value="" disabled>-- Selecciona --</option>
            <option value="5">5 - Excelente</option>
            <option value="4">4 - Muy bueno</option>
            <option value="3">3 - Bueno</option>
            <option value="2">2 - Regular</option>
            <option value="1">1 - Malo</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-3" controlId="resena-comentario">
          <Form.Label>Comentario</Form.Label>
          <Form.Control as="textarea" rows={3} maxLength={500} value={comentario} onChange={(e) => setComentario(e.target.value)} required />
        </Form.Group>
        <Button type="submit" variant="accent-blue">Publicar reseña</Button>
      </Form>
    )
  }

  return (
  <form className="auth-card" noValidate onSubmit={publicar}>
    <h3 className="auth-card-titulo">Deja tu reseña</h3>
    <div className="mb-3">
      <label htmlFor="resena-calificacion" className="form-label">Calificación</label>
      <select id="resena-calificacion" className="form-select" value={calificacion}
        onChange={(e) => setCalificacion(e.target.value)} required>
        <option value="" disabled>-- Selecciona --</option>
        <option value="5">5 - Excelente</option>
        <option value="4">4 - Muy bueno</option>
        <option value="3">3 - Bueno</option>
        <option value="2">2 - Regular</option>
        <option value="1">1 - Malo</option>
      </select>
    </div>
    <div className="mb-3">
      <label htmlFor="resena-comentario" className="form-label">Comentario</label>
      <textarea id="resena-comentario" className="form-control" rows={3} maxLength={500}
        value={comentario} onChange={(e) => setComentario(e.target.value)} required />
    </div>
    <button type="submit" className="btn btn-accent-blue">Publicar reseña</button>
  </form>
)
}

export default ResenasProducto
