import { useCallback, useEffect, useState } from 'react'
import CampoFormulario from '../components/atoms/CampoFormulario.jsx'
import EstadoCatalogo from '../components/molecules/EstadoCatalogo.jsx'
import ModalConfirmar from '../components/molecules/ModalConfirmar.jsx'
import { useApi } from '../hooks/useApi.js'
import { useProductos } from '../context/ProductosContext.jsx'
import { useSesion } from '../context/SesionContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { actualizarProducto, crearProducto, eliminarProducto, listarCategorias } from '../services/productos.js'
import { formatearPrecio } from '../utils/formato.js'

const VACIO = { nombre: '', descripcion: '', precio: '', stock: '', imagen: '', categoriaId: '' }

// CRUD de productos. Todos los roles del panel ven la lista; solo ADMIN crea, edita y elimina
// (el backend lo exige con 403 aunque alguien intente saltarse la interfaz).
function PanelProductos() {
  const { usuarioActual } = useSesion()
  const esAdmin = usuarioActual?.rol === 'ADMIN'
  const { productos, cargando, error, recargar } = useProductos()
  const { datos: categorias } = useApi(useCallback(() => listarCategorias(), []), [])
  const { mostrarToast } = useToast()

  const [editando, setEditando] = useState(null) // null = cerrado; { id?, ...campos } = abierto
  const [errores, setErrores] = useState({})
  const [aEliminar, setAEliminar] = useState(null)

  // Escape cierra el formulario
  useEffect(() => {
    if (!editando) return undefined
    const alTeclear = (e) => { if (e.key === 'Escape') setEditando(null) }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [editando])

  const abrirNuevo = () => { setErrores({}); setEditando({ ...VACIO }) }
  const abrirEdicion = (p) => {
    setErrores({})
    setEditando({
      id: p.id, nombre: p.nombre, descripcion: p.descripcion || '', precio: String(p.precio),
      stock: String(p.stock), imagen: p.imagen || '', categoriaId: String(p.categoriaId),
    })
  }
  const cambiar = (campo) => (e) => setEditando({ ...editando, [campo]: e.target.value })

  async function guardar(e) {
    e.preventDefault()
    const nuevos = {}
    if (!editando.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio.'
    if (editando.precio === '' || Number(editando.precio) < 0) nuevos.precio = 'Ingresa un precio válido.'
    if (editando.stock === '' || Number(editando.stock) < 0) nuevos.stock = 'Ingresa un stock válido.'
    if (!editando.categoriaId) nuevos.categoriaId = 'Selecciona una categoría.'
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    const cuerpo = {
      nombre: editando.nombre.trim(),
      descripcion: editando.descripcion.trim(),
      precio: Number(editando.precio),
      stock: Number(editando.stock),
      imagen: editando.imagen.trim(),
      categoriaId: Number(editando.categoriaId),
    }
    try {
      if (editando.id) await actualizarProducto(editando.id, cuerpo)
      else await crearProducto(cuerpo)
      mostrarToast(editando.id ? 'Producto actualizado' : 'Producto creado')
      setEditando(null)
      recargar()
    } catch (err) {
      if (err.campos && Object.keys(err.campos).length > 0) setErrores(err.campos)
      else mostrarToast(err.message)
    }
  }

  async function eliminar() {
    const producto = aEliminar
    setAEliminar(null)
    try {
      await eliminarProducto(producto.id)
      mostrarToast('Producto eliminado')
      recargar()
    } catch (err) {
      mostrarToast(err.message)
    }
  }

  return (
    <>
      <div className="panel-cabecera">
        <h2>Productos</h2>
        {esAdmin && <button type="button" className="btn btn-accent-green" onClick={abrirNuevo}>Nuevo producto</button>}
      </div>

      <EstadoCatalogo cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <div className="tabla-scroll">
          <table className="tabla">
            <caption className="visually-hidden">Lista de productos</caption>
            <thead>
              <tr>
                <th scope="col">ID</th><th scope="col">Nombre</th><th scope="col">Categoría</th>
                <th scope="col">Precio</th><th scope="col">Stock</th>{esAdmin && <th scope="col">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria}</td>
                  <td>{formatearPrecio(p.precio)}</td>
                  <td>{p.stock}</td>
                  {esAdmin && (
                    <td>
                      <div className="panel-acciones">
                        <button type="button" className="btn btn-chico btn-outline-accent" aria-label={`Editar ${p.nombre}`} onClick={() => abrirEdicion(p)}>Editar</button>
                        <button type="button" className="btn btn-chico btn-peligro" aria-label={`Eliminar ${p.nombre}`} onClick={() => setAEliminar(p)}>Eliminar</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editando && (
        <div className="modal-fondo" onClick={() => setEditando(null)}>
          <div className="modal-caja" role="dialog" aria-modal="true" aria-labelledby="prod-titulo" onClick={(e) => e.stopPropagation()}>
            <form noValidate onSubmit={guardar}>
              <header>
                <h2 id="prod-titulo">{editando.id ? 'Editar producto' : 'Nuevo producto'}</h2>
              </header>
              <div className="modal-cuerpo">
                <CampoFormulario id="prod-nombre" label="Nombre" maxLength={100} value={editando.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
                <CampoFormulario id="prod-descripcion" label="Descripción" maxLength={500} value={editando.descripcion} onChange={cambiar('descripcion')} error={errores.descripcion} />
                <div className="panel-campo">
                  <label htmlFor="prod-categoria">Categoría</label>
                  <select id="prod-categoria" className="form-control" value={editando.categoriaId} onChange={cambiar('categoriaId')}
                    aria-invalid={errores.categoriaId ? 'true' : undefined} aria-describedby={errores.categoriaId ? 'prod-categoria-error' : undefined}>
                    <option value="">Selecciona…</option>
                    {(categorias || []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                  {errores.categoriaId && <div id="prod-categoria-error" className="panel-error-campo" role="alert">{errores.categoriaId}</div>}
                </div>
                <CampoFormulario id="prod-precio" label="Precio (CLP)" type="number" min={0} value={editando.precio} onChange={cambiar('precio')} error={errores.precio} />
                <CampoFormulario id="prod-stock" label="Stock" type="number" min={0} value={editando.stock} onChange={cambiar('stock')} error={errores.stock} />
                <CampoFormulario id="prod-imagen" label="Imagen (ruta)" placeholder="/images/ps5.jpg" value={editando.imagen} onChange={cambiar('imagen')} error={errores.imagen} />
              </div>
              <footer>
                <button type="button" className="btn btn-outline-accent" onClick={() => setEditando(null)}>Cancelar</button>
                <button type="submit" className="btn btn-accent-blue">Guardar</button>
              </footer>
            </form>
          </div>
        </div>
      )}

      <ModalConfirmar
        mostrar={Boolean(aEliminar)}
        titulo="Eliminar producto"
        mensaje={`¿Seguro que quieres eliminar "${aEliminar?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirmar={eliminar}
        onCancelar={() => setAEliminar(null)}
      />
    </>
  )
}

export default PanelProductos