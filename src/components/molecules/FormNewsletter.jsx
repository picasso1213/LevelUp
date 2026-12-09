import { useState } from 'react'
import { esCorreoValido } from '../../utils/validaciones.js'

// Molécula con estado propio: el correo escrito y el mensaje de resultado
function FormNewsletter() {
  const [correo, setCorreo] = useState('')
  const [feedback, setFeedback] = useState({ texto: '', error: false })

  function enviar(e) {
    e.preventDefault()
    if (!correo.trim() || !esCorreoValido(correo)) {
      setFeedback({ texto: 'Ingresa un correo electrónico válido.', error: true })
      return
    }
    setFeedback({ texto: '¡Listo! Te avisaremos de nuestras novedades.', error: false })
    setCorreo('')
  }

  return (
  <form noValidate className="newsletter-form" onSubmit={enviar}>
    <label htmlFor="newsletter-email" className="form-label visually-hidden">Correo electrónico</label>
    <div className="newsletter-row">
      <input
        type="email" id="newsletter-email" placeholder="tu@correo.com" maxLength={100}
        autoComplete="email" value={correo}
        className={`form-control${feedback.error ? ' is-invalid' : ''}`}
        aria-invalid={feedback.error ? 'true' : undefined}
        onChange={(e) => setCorreo(e.target.value)}
      />
      <button type="submit" className="btn btn-accent-blue">Suscribirme</button>
    </div>
    <div className={`form-feedback${feedback.error ? ' error' : ''}`} role="status" aria-live="polite">{feedback.texto}</div>
  </form>
)
}

export default FormNewsletter
