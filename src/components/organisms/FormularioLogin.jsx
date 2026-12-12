import { useState } from 'react'
import Enlace from '../atoms/Enlace.jsx'
import { useLocation, useNavigate } from 'react-router-dom'
import CampoFormulario from '../atoms/CampoFormulario.jsx'
import { useSesion } from '../../context/SesionContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { validarLogin } from '../../utils/validaciones.js'

function FormularioLogin() {
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [errores, setErrores] = useState({})
  const { iniciarSesion } = useSesion()
  const { mostrarToast } = useToast()
  const navigate = useNavigate()
  const ubicacion = useLocation()

    async function enviar(e) {
    e.preventDefault()
    setError('')
    const nuevos = validarLogin(correo, password)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return
    if (!(await iniciarSesion(correo, password))) {
      setError('Correo o contraseña incorrectos.')
      return
    }
    mostrarToast('Sesión iniciada')
    // Vuelve a la página que se quería abrir (la deja RutaPrivada en location.state)
    navigate(ubicacion.state?.desde || '/perfil', { replace: true })
  }

  return (
  <form className="auth-card" noValidate onSubmit={enviar}>
    {error && <div className="alerta alerta-error" role="alert">{error}</div>}
    <CampoFormulario id="login-correo" label="Correo" type="email" maxLength={100} autoComplete="email"
      placeholder="tu@duoc.cl / @profesor.duoc.cl / @gmail.com" value={correo} onChange={(e) => setCorreo(e.target.value)} error={errores.correo} />
    <CampoFormulario id="login-password" label="Contraseña" type="password" maxLength={10} autoComplete="current-password"
      value={password} onChange={(e) => setPassword(e.target.value)} error={errores.password} />
    <button type="submit" className="btn btn-accent-blue w-100">Iniciar sesión</button>
    <p className="auth-link mt-3">¿No tienes cuenta? <Enlace pagina="registro">Regístrate aquí</Enlace></p>
  </form>
)
}

export default FormularioLogin
