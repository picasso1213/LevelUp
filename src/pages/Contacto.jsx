import FormularioContacto from '../components/organisms/FormularioContacto.jsx'

function Contacto() {
  return (
    <>
      <section className="panel panel-tight">
        <div className="contenedor">
          <h1>Hablemos</h1>
          <p className="lead">¿Dudas sobre un pedido, una cotización o el estado de tu compra? Escríbenos y te respondemos a la brevedad.</p>
        </div>
      </section>
      <section className="panel">
        <div className="contenedor">
          <div className="split split-lg split-lg-7-5">
            <FormularioContacto />
            <aside className="contacto-directo">
              <h2>Otras formas de contactarnos</h2>
              <a className="btn btn-accent-green whatsapp-btn" href="https://wa.me/56900000000" target="_blank" rel="noopener noreferrer">Chatea por WhatsApp</a>
              <ul className="footer-links">
                <li>Correo: contacto@levelupgamer.cl</li>
                <li>Instagram: <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer">@levelupgamer</a></li>
                <li>Atención: lunes a viernes, 9:00 a 18:00</li>
              </ul>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}

export default Contacto