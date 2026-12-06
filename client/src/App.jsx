import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Check,
  FlaskConical,
  Leaf,
  LogOut,
  MessageCircle,
  Menu,
  PackageCheck,
  ShieldCheck,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import AdminPage from './pages/AdminPage'
import { useCart } from './useCart'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import ShopPage from './pages/ShopPage'
import { useAuth } from './useAuth'
import './App.css'

const formula = [
  { ingredient: 'Kéfir de agua', amount: '49,9%', color: 'bg-forest' },
  { ingredient: 'Gelatina sin sabor', amount: '15%', color: 'bg-mango' },
  { ingredient: 'Azúcar', amount: '12,5%', color: 'bg-berry' },
  { ingredient: 'Agua', amount: '12,5%', color: 'bg-sky-500' },
  { ingredient: 'Pulpa de fruta natural', amount: '9,5%', color: 'bg-grape' },
  { ingredient: 'Agar + goma xantana', amount: '0,7%', color: 'bg-stone-400' },
]

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { itemCount } = useCart()

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          aria-label="KÉFIRÚ, ir al inicio"
          className="flex items-center gap-2.5"
          onClick={closeMenu}
          to="/"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-white">
            <Leaf aria-hidden="true" size={21} strokeWidth={2.2} />
          </span>
          <span className="font-display text-[1.4rem] font-bold tracking-[-0.06em] text-forest">
            KÉFIRÚ<span className="text-mango">.</span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          <Link className="nav-link" to="/">Inicio</Link>
          <Link className="nav-link" to="/tienda">Tienda</Link>
          {isAdmin && <Link className="nav-link" to="/admin">Panel Admin</Link>}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            aria-label={`Carrito de compras, ${itemCount} productos`}
            className="cart-button"
            to="/carrito"
          >
            <ShoppingBasket aria-hidden="true" size={19} />
            <span className="cart-badge">{itemCount}</span>
          </Link>
          {user ? (
            <>
              <span className="max-w-32 truncate text-sm font-semibold text-forest-dark">{user.name}</span>
              <button className="button-logout" onClick={logout} type="button"><LogOut size={16} /> Cerrar sesión</button>
            </>
          ) : (
            <Link className="button-login" to="/login">Iniciar sesión</Link>
          )}
        </div>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="grid h-11 w-11 place-items-center rounded-full border border-forest/15 text-forest md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {menuOpen && (
        <nav aria-label="Navegación móvil" className="mobile-menu md:hidden">
          <Link onClick={closeMenu} to="/">Inicio</Link>
          <Link onClick={closeMenu} to="/tienda">Tienda</Link>
          {isAdmin && <Link onClick={closeMenu} to="/admin">Panel Admin</Link>}
          <Link onClick={closeMenu} to="/carrito">Carrito ({itemCount})</Link>
          {user ? (
            <>
              <span className="mobile-user-name">Hola, {user.name}</span>
              <button className="mobile-logout" onClick={() => { logout(); closeMenu() }} type="button">Cerrar sesión</button>
            </>
          ) : (
            <Link className="mobile-login" onClick={closeMenu} to="/login">Iniciar sesión</Link>
          )}
        </nav>
      )}
    </header>
  )
}

function HeroArtwork() {
  return (
    <div
      aria-label="Ilustración de gomitas KÉFIRÚ elaboradas con pulpa de fruta"
      className="hero-art"
      role="img"
    >
      <div className="art-sun" />
      <div className="art-leaf art-leaf-one" />
      <div className="art-leaf art-leaf-two" />
      <div className="floating-note note-live">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-forest/10 text-forest">
          <Sparkles aria-hidden="true" size={18} />
        </span>
        <span><strong>Cultivos vivos</strong><small>Una comunidad natural</small></span>
      </div>
      <div className="gummy gummy-mango" />
      <div className="gummy gummy-strawberry" />
      <div className="product-pack">
        <div className="pack-topline"><Leaf aria-hidden="true" size={15} /> CULTIVOS VIVOS</div>
        <div className="pack-logo">KÉFIRÚ<span>.</span></div>
        <p>Pequeñas gomitas,<br />una idea viva.</p>
        <div className="pack-fruit">
          <span className="fruit-dot fruit-mango" />
          <span className="fruit-dot fruit-grape" />
          <span className="fruit-dot fruit-strawberry" />
        </div>
        <div className="pack-footer">KÉFIR DE AGUA + FRUTA REAL</div>
      </div>
      <div className="floating-note note-fruit">
        <span className="fruit-mini fruit-mini-mango" />
        <span><strong>Fruta de verdad</strong><small>Pulpa natural</small></span>
      </div>
      <span className="art-caption">HECHAS CON CUIDADO EN MEDELLÍN</span>
    </div>
  )
}

function HomePage() {
  return (
    <main>
      <section className="overflow-hidden bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 lg:grid-cols-[1.02fr_.98fr] lg:gap-4 lg:px-10 lg:pb-24 lg:pt-14">
          <div className="relative z-10 max-w-2xl">
            <div className="eyebrow"><span /> FERMENTACIÓN NATURAL, NUEVA FORMA</div>
            <h1 className="mt-7 font-display text-[clamp(3.2rem,7vw,6.1rem)] font-medium leading-[.99] tracking-[-.065em] text-forest-dark">
              Pequeñas gomitas,<br />
              <span className="text-fruit-ink">una idea viva.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-stone-600 sm:text-xl">
              Kéfir de agua y pulpa de fruta real en una gomita hecha para disfrutar,
              compartir y descubrir algo nuevo.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link className="button-primary" to="/tienda">
                Comprar ahora <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <a className="button-secondary" href="#nuestra-idea">
                Conoce nuestra idea <ArrowDown aria-hidden="true" size={16} />
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-stone-600">
              <span className="inline-flex items-center gap-2"><Check className="text-forest" size={16} /> Pulpa de fruta real</span>
              <span className="inline-flex items-center gap-2"><Check className="text-forest" size={16} /> Cultivos vivos</span>
            </div>
          </div>
          <HeroArtwork />
        </div>
      </section>

      <section aria-label="Lo que hace especial a KÉFIRÚ" className="border-y border-forest/10 bg-white/70">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-forest/10 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-10">
          <div className="flex items-center gap-4 py-5 sm:justify-center sm:py-6">
            <span className="trust-icon"><Leaf size={19} /></span>
            <span><strong className="block text-sm text-forest-dark">Fermentación natural</strong><small className="text-xs text-stone-500">Kéfir de agua</small></span>
          </div>
          <div className="flex items-center gap-4 py-5 sm:justify-center sm:py-6">
            <span className="trust-icon"><Sparkles size={19} /></span>
            <span><strong className="block text-sm text-forest-dark">Fruta de verdad</strong><small className="text-xs text-stone-500">Pulpa natural</small></span>
          </div>
          <div className="flex items-center gap-4 py-5 sm:justify-center sm:py-6">
            <span className="trust-icon"><Snowflake size={19} /></span>
            <span><strong className="block text-sm text-forest-dark">Siempre refrigeradas</strong><small className="text-xs text-stone-500">Conservación a 4 °C</small></span>
          </div>
        </div>
      </section>

      <section className="section-space bg-white" id="nuestra-idea">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-20 lg:px-10">
          <div>
            <div className="eyebrow"><span /> UNA NUEVA FORMA DE DISFRUTAR</div>
            <h2 className="section-title mt-5">Una tradición viva,<br /><em>en otra forma.</em></h2>
            <p className="mt-6 max-w-md leading-7 text-stone-600">
              El kéfir de agua es una bebida fermentada tradicional. Su sabor ácido
              y su formato líquido pueden ser nuevos para muchas personas.
            </p>
            <p className="mt-4 max-w-md leading-7 text-stone-600">
              KÉFIRÚ explora una alternativa: gomitas elásticas con pulpa de fruta,
              elaboradas a partir de la comunidad microbiana propia del kéfir.
            </p>
            <a className="text-link mt-7" href="#ciencia">
              Así nace la fórmula <ArrowRight size={16} />
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="idea-card idea-card-problem">
              <span className="idea-number">01 / EL RETO</span>
              <div className="idea-icon bg-mango/15 text-mango"><FlaskConical size={22} /></div>
              <h3>El kéfir, más cercano</h3>
              <p>Su formato líquido y su acidez pueden ser una barrera para quienes apenas lo están conociendo.</p>
            </article>
            <article className="idea-card idea-card-solution">
              <span className="idea-number">02 / LA EXPLORACIÓN</span>
              <div className="idea-icon bg-forest/10 text-forest"><Sparkles size={22} /></div>
              <h3>Una gomita diferente</h3>
              <p>Una textura elástica, fruta real y cultivos vivos como punto de partida para una experiencia nueva.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="science-section section-space" id="ciencia">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-20 lg:px-10">
          <div>
            <div className="eyebrow eyebrow-light"><span /> CIENCIA QUE SE PUEDE EXPLORAR</div>
            <h2 className="section-title mt-5 text-white">Una fórmula en<br /><em>construcción.</em></h2>
            <p className="mt-6 max-w-lg leading-7 text-white/70">
              Esta fórmula piloto combina kéfir de agua, gelificantes y pulpa.
              El proyecto estudia cómo dar forma a una gomita que conserve la
              comunidad microbiana del fermento.
            </p>
            <div className="science-note mt-8">
              <FlaskConical aria-hidden="true" size={20} />
              <p>El kéfir contiene bacterias ácido-lácticas y levaduras que forman una comunidad microbiana.</p>
            </div>
          </div>

          <div className="formula-card">
            <div className="flex items-start justify-between gap-5 border-b border-forest/10 pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-[.16em] text-forest">FÓRMULA PILOTO</span>
                <h3 className="mt-1 font-display text-2xl text-forest-dark">Ingredientes, en equilibrio</h3>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-forest"><Leaf size={20} /></span>
            </div>
            <ul className="mt-5 space-y-4">
              {formula.map((item) => (
                <li className="flex items-center gap-3" key={item.ingredient}>
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  <span className="flex-1 text-sm text-stone-600">{item.ingredient}</span>
                  <strong className="w-14 text-right text-sm text-forest-dark">{item.amount}</strong>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-forest/10 pt-4 text-xs leading-5 text-stone-500">
              Composición de referencia para una formulación piloto; puede ajustarse durante el desarrollo.
            </p>
          </div>
        </div>
      </section>

      <section className="section-space bg-cream" id="conservacion">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow justify-center"><span /> CUIDAR TAMBIÉN ES CONTAR LA VERDAD</div>
            <h2 className="section-title mt-5">Lo vivo merece<br /><em>cuidado y claridad.</em></h2>
            <p className="mt-5 leading-7 text-stone-600">
              Creemos que una buena idea se comparte con honestidad: información
              clara sobre el producto y cuidado en cada etapa.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            <article className="ethics-card">
              <span className="ethics-icon"><ShieldCheck size={22} /></span>
              <h3>Comunicación honesta</h3>
              <p>Sin promesas médicas ni beneficios que no hayan sido comprobados.</p>
            </article>
            <article className="ethics-card">
              <span className="ethics-icon"><PackageCheck size={22} /></span>
              <h3>Etiqueta clara</h3>
              <p>Información visible sobre ingredientes y presencia de cultivos vivos.</p>
            </article>
            <article className="ethics-card">
              <span className="ethics-icon"><Snowflake size={22} /></span>
              <h3>Cadena de frío</h3>
              <p>Refrigeración recomendada a 4 °C para cuidar la viabilidad microbiana.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="closing-orb" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:py-16 lg:px-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[.18em] text-white/60">UN PROYECTO QUE SIGUE CRECIENDO</span>
            <h2 className="mt-3 font-display text-3xl leading-tight tracking-[-.04em] text-white sm:text-4xl">
              Descubre las gomitas KÉFIRÚ.
            </h2>
          </div>
          <Link className="button-cream" to="/tienda">
            Explorar sabores <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
    </main>
  )
}

function ComingSoonPage({ title, description, icon: Icon }) {
  return (
    <main className="grid min-h-[65vh] place-items-center bg-cream px-5 py-16">
      <div className="max-w-lg text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest/10 text-forest">
          <Icon aria-hidden="true" size={28} />
        </span>
        <p className="eyebrow mt-7 justify-center"><span /> KÉFIRÚ</p>
        <h1 className="mt-4 font-display text-4xl tracking-[-.05em] text-forest-dark">{title}</h1>
        <p className="mt-4 leading-7 text-stone-600">{description}</p>
        <Link className="button-primary mt-8" to="/">Volver al inicio <ArrowRight size={18} /></Link>
      </div>
    </main>
  )
}

function SiteFooter() {
  return (
    <footer className="bg-forest-dark text-white">
      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-[auto_1fr_auto_auto] lg:items-center lg:gap-8 lg:px-10">
        <Link aria-label="KÉFIRÚ, ir al inicio" className="font-display text-xl font-bold tracking-[-.05em]" to="/">
          KÉFIRÚ<span className="text-mango">.</span>
        </Link>
        <p className="max-w-xl text-xs leading-5 text-white/60 sm:col-span-2 lg:col-span-1">
          Proyecto de la Escuela de Microbiología · Universidad de Antioquia.
          Información del producto en desarrollo.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <a
            aria-label="Escríbenos por WhatsApp"
            className="social-link"
            href="https://wa.me/573117877443"
            rel="noopener noreferrer"
            target="_blank"
          >
            <MessageCircle aria-hidden="true" size={17} /> WhatsApp
          </a>
          <a
            aria-label="Visita Instagram @nicolascarmonac_"
            className="social-link"
            href="https://www.instagram.com/nicolascarmonac_/"
            rel="noopener noreferrer"
            target="_blank"
          >
            <Camera aria-hidden="true" size={17} /> Instagram
          </a>
        </div>
        <a className="text-sm text-white/80 transition hover:text-white" href="/#conservacion">Nuestro compromiso</a>
      </div>
    </footer>
  )
}

function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) {
    return <Navigate replace to={`/login?redirect=${encodeURIComponent(location.pathname)}`} />
  }
  return children
}

function RequireAdmin({ children }) {
  const { user } = useAuth()
  if (!user) {
    return <Navigate replace to="/login" />
  }
  if (user.role !== 'admin') {
    return <Navigate replace to="/" />
  }
  return children
}

function App() {
  return (
    <div className="app-shell flex min-h-screen flex-col bg-cream text-ink">
      <SiteHeader />
      <div className="site-content">
        <Routes>
          <Route element={<HomePage />} path="/" />
          <Route element={<ShopPage />} path="/tienda" />
          <Route
            element={<AuthPage mode="login" />}
            path="/login"
          />
          <Route element={<AuthPage mode="register" />} path="/registro" />
          <Route element={<CartPage />} path="/carrito" />
          <Route element={<RequireAuth><CheckoutPage /></RequireAuth>} path="/checkout" />
          <Route element={<RequireAdmin><AdminPage /></RequireAdmin>} path="/admin" />
          <Route
            element={(
              <ComingSoonPage
                description="No encontramos esta página, pero puedes volver a descubrir KÉFIRÚ."
                icon={Leaf}
                title="Esta página no existe"
              />
            )}
            path="*"
          />
        </Routes>
      </div>
      <SiteFooter />
    </div>
  )
}

export default App
