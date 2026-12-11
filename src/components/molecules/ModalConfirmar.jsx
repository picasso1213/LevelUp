import { useEffect } from 'react'

// Molécula: ventana de confirmación para acciones que no se pueden deshacer (eliminar).
function ModalConfirmar({ mostrar, titulo, mensaje, textoConfirmar = 'Eliminar', onConfirmar, onCancelar }) {
  useEffect(() => {
    if (!mostrar) return undefined
    const alTeclear = (e) => { if (e.key === 'Escape') onCancelar() }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [mostrar, onCancelar])

  if (!mostrar) return null
  return (
    <div className="modal-fondo" onClick={onCancelar}>
      <div className="modal-caja" role="dialog" aria-modal="true" aria-labelledby="modal-confirmar-titulo" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2 id="modal-confirmar-titulo">{titulo}</h2>
        </header>
        <div className="modal-cuerpo">{mensaje}</div>
        <footer>
          <button type="button" className="btn btn-outline-accent" onClick={onCancelar}>Cancelar</button>
          <button type="button" className="btn btn-peligro" onClick={onConfirmar}>{textoConfirmar}</button>
        </footer>
      </div>
    </div>
  )
}

export default ModalConfirmar