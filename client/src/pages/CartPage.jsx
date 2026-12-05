import { ArrowLeft, Minus, Plus, ShoppingBasket, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../useCart'
import { useAuth } from '../useAuth'
import { formatCop } from '../lib/formatCurrency'

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart()
  const { user } = useAuth()

  return (
    <main className="min-h-[65vh] bg-cream">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-forest transition hover:text-forest-dark" to="/tienda">
          <ArrowLeft size={17} /> Seguir comprando
        </Link>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow"><span /> TU SELECCIÓN</p>
            <h1 className="mt-3 font-display text-5xl tracking-[-.06em] text-forest-dark">Tu carrito</h1>
          </div>
          {items.length > 0 && <p className="text-sm text-stone-500">{items.reduce((count, item) => count + item.quantity, 0)} productos</p>}
        </div>

        {items.length === 0 ? (
          <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-forest/10 text-forest">
              <ShoppingBasket size={28} />
            </span>
            <h2 className="mt-5 font-display text-2xl text-forest-dark">Tu carrito está esperando sabores</h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">Explora las gomitas y agrega tus favoritas para empezar.</p>
            <Link className="button-primary mt-6" to="/tienda">Ir a la tienda</Link>
          </div>
        ) : (
          <div className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_350px]">
            <div className="overflow-hidden rounded-[22px] border border-stone-200 bg-white">
              {items.map((item, index) => (
                <article className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6 ${index > 0 ? 'border-t border-stone-100' : ''}`} key={item.productId}>
                  <div className="cart-product-art grid h-24 w-full shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-100 to-emerald-100 sm:w-24">
                    <span aria-hidden="true" className="text-4xl">{item.flavor.toLowerCase() === 'mango' ? '🥭' : item.flavor.toLowerCase() === 'uva' ? '🍇' : item.flavor.toLowerCase() === 'fresa' ? '🍓' : '🍬'}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[.14em] text-stone-400">KÉFIRÚ · {item.flavor}</p>
                    <h2 className="mt-1 font-display text-lg leading-tight text-forest-dark">{item.name}</h2>
                    <p className="mt-1 text-sm text-stone-500">{formatCop(item.price)} / unidad</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="quantity-control" aria-label={`Cantidad de ${item.flavor}`}>
                      <button
                        aria-label={`Disminuir cantidad de ${item.flavor}`}
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        type="button"
                      >
                        <Minus size={15} />
                      </button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button
                        aria-label={`Aumentar cantidad de ${item.flavor}`}
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        type="button"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                    <strong className="min-w-[88px] text-right text-sm text-forest-dark">{formatCop(item.price * item.quantity)}</strong>
                    <button
                      aria-label={`Eliminar ${item.flavor} del carrito`}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => removeItem(item.productId)}
                      type="button"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="rounded-[22px] border border-stone-200 bg-white p-6">
              <h2 className="font-display text-2xl text-forest-dark">Resumen</h2>
              <div className="mt-6 flex justify-between border-b border-stone-100 pb-4 text-sm text-stone-500">
                <span>Subtotal</span><strong className="text-forest-dark">{formatCop(subtotal)}</strong>
              </div>
              <p className="mt-4 text-xs leading-5 text-stone-500">El costo de envío refrigerado se calculará en el siguiente paso.</p>
              <Link className="button-primary mt-6 w-full" to={user ? '/checkout' : '/login?redirect=/checkout'}>
                Finalizar compra <ArrowLeft className="rotate-180" size={17} />
              </Link>
              <p className="mt-4 text-center text-[11px] leading-5 text-stone-400">Conserva las gomitas refrigeradas a 4 °C.</p>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
