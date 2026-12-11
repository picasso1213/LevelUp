import EnlaceBoton from '../components/atoms/EnlaceBoton.jsx'
import CatalogoProductos from '../components/organisms/CatalogoProductos.jsx'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useResenas } from '../context/ResenasContext.jsx'
import EstadoCatalogo from '../components/molecules/EstadoCatalogo.jsx'
import { useProductos } from '../context/ProductosContext.jsx'
import { categoriasDe } from '../utils/productos.js'

function Inicio() {
  const { productos, agregar } = useCarrito()
  const { cargando, error, recargar } = useProductos()
  const { resenas } = useResenas()

  return (
  <>
    <section className="hero">
      <div className="contenedor">
        <div className="split split-lg split-centro">
          <div className="hero-text">
            <h1>Sube de nivel<br />tu setup</h1>
            <p className="lead">Consolas, accesorios, PC gamers y sillas para los entusiastas de los videojuegos en Chile. Sin tienda física, con despacho a todo el país.</p>
            <div className="hero-actions">
              <EnlaceBoton pagina="productos">Ver productos</EnlaceBoton>
              <EnlaceBoton pagina="registro" variant="outline-accent">Únete gratis</EnlaceBoton>
            </div>
          </div>
          <div>
            <img className="hero-image img-fluid" src="/images/hero-setup.png" width="560" height="420" alt="Setup gamer con consola y control" />
          </div>
        </div>
      </div>
    </section>

    <section className="panel">
      <div className="contenedor">
        <h2>Quiénes somos</h2>
        <p>Level-Up Gamer nació hace dos años para responder a la creciente demanda de los gamers chilenos. Ofrecemos una experiencia de compra personalizada, con un programa de puntos <strong>LevelUp</strong> que premia a nuestra comunidad más fiel.</p>
      </div>
    </section>

    <section className="panel">
      <div className="contenedor">
        <h2>Por qué elegirnos</h2>
        <div className="grid-3">
          <article className="beneficio-card h-100"><h3>Despacho a todo Chile</h3><p>Sin tienda física, pero con entregas a todas las regiones del país.</p></article>
          <article className="beneficio-card h-100"><h3>20% dcto. con correo Duoc</h3><p>Regístrate con tu correo institucional y obtén descuento de por vida.</p></article>
          <article className="beneficio-card h-100"><h3>Programa LevelUp</h3><p>Gana puntos por tus compras y referidos, y cámbialos por productos.</p></article>
        </div>
      </div>
    </section>

    <section className="panel">
      <div className="contenedor">
        <h2>Categorías</h2>
        <div className="d-flex flex-wrap gap-2">
          {/* Cada categoría abre el catálogo ya filtrado (se pasa como parámetro) */}
          {categoriasDe(productos).map((c) => (
            <EnlaceBoton key={c} pagina="productos" params={{ categoria: c }} variant="outline-accent">{c}</EnlaceBoton>
          ))}
        </div>
      </div>
    </section>

    <section className="panel">
      <div className="contenedor">
        <h2>Productos destacados</h2>
        <EstadoCatalogo cargando={cargando} error={error} onReintentar={recargar} />
        {!cargando && !error && <CatalogoProductos productos={productos} resenas={resenas} onAgregar={agregar} />}
      </div>
    </section>
  </>
)
}

export default Inicio
