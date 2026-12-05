import { useEffect, useState } from 'react'
import { ArrowRight, Check, Minus, Plus, ShoppingBasket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../useCart'
import { formatCop } from '../lib/formatCurrency'

const flavorArt = {
  mango: { fruit: '🥭', className: 'from-amber-100 to-orange-200', accent: 'bg-mango' },
  uva: { fruit: '🍇', className: 'from-purple-100 to-violet-200', accent: 'bg-grape' },
  fresa: { fruit: '🍓', className: 'from-pink-100 to-rose-200', accent: 'bg-berry' },
}

function getFlavorArt(flavor) {
  const key = flavor.toLowerCase()
  return flavorArt[key] || { fruit: '🍬', className: 'from-emerald-100 to-lime-100', accent: 'bg-forest' }
}

function ProductCard({ product }) {
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()
  const art = getFlavorArt(product.flavor)
  const hasStock = product.stock > 0

  function changeQuantity(amount) {
    setQuantity((current) => Math.max(1, Math.min(product.stock, current + amount)))
    setAdded(false)
  }

  function addProduct() {
    if (addItem(product, quantity)) {
      setAdded(true)
    }
  }

  return (
    <article className="overflow-hidden rounded-[24px] border border-stone-200/80 bg-white shadow-[0_12px_35px_rgba(25,57,34,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(25,57,34,0.1)]">
      <div className={`product-visual relative grid h-60 place-items-center overflow-hidden bg-gradient-to-br ${art.className}`}>
        <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.13em] text-forest">
          <span className={`h-1.5 w-1.5 rounded-full ${art.accent}`} />
          Cultivos vivos
        </span>
        <div className="product-fruit" aria-hidden="true">{art.fruit}</div>
        <div className="product-gummy product-gummy-one" />
        <div className="product-gummy product-gummy-two" />
        <span className="absolute bottom-4 right-5 font-display text-5xl font-bold tracking-[-.08em] text-forest/10">
          {product.flavor}
        </span>
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-stone-400">KÉFIRÚ · {product.flavor}</p>
            <h2 className="mt-2 font-display text-[1.4rem] leading-tight tracking-[-.04em] text-forest-dark">{product.name}</h2>
          </div>
          <span className="mt-1 whitespace-nowrap text-base font-bold text-forest-dark">{formatCop(product.price)}</span>
        </div>
        <p className="mt-3 min-h-[48px] text-sm leading-6 text-stone-500">{product.description}</p>
        <p className={`mt-4 text-xs font-medium ${hasStock ? 'text-forest' : 'text-rose-600'}`}>
          {hasStock ? `${product.stock} disponibles` : 'Agotado'}
        </p>
        <div className="mt-4 flex items-center gap-3">
          <div className="quantity-control" aria-label={`Cantidad de ${product.flavor}`}>
            <button
              aria-label={`Disminuir cantidad de ${product.flavor}`}
              disabled={!hasStock || quantity <= 1}
              onClick={() => changeQuantity(-1)}
              type="button"
            >
              <Minus size={15} />
            </button>
            <span aria-live="polite">{quantity}</span>
            <button
              aria-label={`Aumentar cantidad de ${product.flavor}`}
              disabled={!hasStock || quantity >= product.stock}
              onClick={() => changeQuantity(1)}
              type="button"
            >
              <Plus size={15} />
            </button>
          </div>
          <button
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-forest px-4 text-sm font-bold text-white transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:bg-stone-300"
            disabled={!hasStock}
            onClick={addProduct}
            type="button"
          >
            {added ? <><Check size={17} /> Agregadas</> : <><ShoppingBasket size={17} /> Agregar al carrito</>}
          </button>
        </div>
        {added && (
          <p aria-live="polite" className="mt-3 text-center text-xs font-semibold text-forest">
            {quantity} {quantity === 1 ? 'producto agregado' : 'productos agregados'} al carrito.
          </p>
        )}
      </div>
    </article>
  )
}

export default function ShopPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        const response = await fetch('/api/products', { signal: controller.signal })
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || 'No pudimos cargar los productos.')
        }
        if (!Array.isArray(result)) {
          throw new Error('La respuesta del catálogo no tiene el formato esperado.')
        }
        setProducts(result)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          console.error('No se pudo cargar el catálogo.', loadError)
          setError(loadError.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [])

  return (
    <main className="min-h-[65vh] bg-cream">
      <section className="store-banner">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <p className="eyebrow"><span /> PULPA REAL · CULTIVOS VIVOS</p>
          <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-5xl tracking-[-.06em] text-forest-dark sm:text-6xl">Elige tu sabor.</h1>
              <p className="mt-4 max-w-xl leading-7 text-stone-600">Pequeñas gomitas hechas con kéfir de agua y pulpa de fruta. Elige tu favorito y agrégalo al carrito.</p>
            </div>
            <Link className="store-cart-link" to="/carrito"><ShoppingBasket size={18} /> Ver carrito <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        {loading && <p className="py-16 text-center text-stone-500">Cargando sabores KÉFIRÚ…</p>}
        {!loading && error && (
          <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <h2 className="font-display text-xl text-rose-900">No pudimos cargar la tienda</h2>
            <p className="mt-2 text-sm text-rose-800">{error}</p>
            <p className="mt-2 text-xs text-rose-700">Verifica que la API del backend esté iniciada e inténtalo de nuevo.</p>
          </div>
        )}
        {!loading && !error && products.length === 0 && (
          <p className="py-16 text-center text-stone-500">Todavía no hay sabores disponibles.</p>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        )}
        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-forest/10 bg-white/70 p-5 text-sm leading-6 text-stone-600">
          <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-forest" />
          <p>Producto con cultivos vivos. Mantener refrigerado a 4 °C. Consulta siempre los ingredientes en la etiqueta.</p>
        </div>
      </section>
    </main>
  )
}
