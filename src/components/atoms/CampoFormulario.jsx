import { Form } from 'react-bootstrap'

// Átomo: etiqueta + control + mensaje de error (accesible: label enlazado por id).
// "as" permite usarlo como <select> o <textarea>; los hijos son las <option>.
function CampoFormulario({ id, label, error, ayuda, as, children, className = 'mb-3', ...resto }) {
  const idError = `${id}-error`
  const idAyuda = `${id}-ayuda`
  const describedBy = [error && idError, ayuda && idAyuda].filter(Boolean).join(' ') || undefined

  const props = {
    id,
    className: `${as === 'select' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : ''}`,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    ...resto,
  }

  let control
  if (as === 'select') control = <select {...props}>{children}</select>
  else if (as === 'textarea') control = <textarea {...props} />
  else control = <input {...props} />

  return (
    <div className={className}>
      <label htmlFor={id} className="form-label">{label}</label>
      {control}
      {error && <div id={idError} className="invalid-feedback show" role="alert">{error}</div>}
      {ayuda && <small id={idAyuda} className="text-secondary d-block">{ayuda}</small>}
    </div>
  )
}

export default CampoFormulario
