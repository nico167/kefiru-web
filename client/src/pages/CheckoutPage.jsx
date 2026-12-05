import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CreditCard, Leaf, Snowflake } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../useAuth'
import { useCart } from '../useCart'
import { formatCop } from '../lib/formatCurrency'

const paymentOptions = [
  { value: 'tarjeta', label: 'Tarjeta de crédito', icon: CreditCard, detail: 'Pago simulado' },
  { value: 'nequi', label: 'Nequi', icon: 'N', detail: 'Pago simulado' },
  { value: 'pse', label: 'PSE', icon: 'PSE', detail: 'Pago simulado' },
]

function OrderReceipt({ order }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
      <section className="rounded-[26px] border border-stone-200 bg-white p-7 text-center shadow-[0_14px_45px_rgba(25,57,34,0.07)] sm:p-10">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest/10 text-forest">
          <Check size={30} />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-forest">PAGO APROBADO</p>
        <h1 className="mt-3 font-display text-4xl tracking-[-.06em] text-forest-dark">¡Gracias por tu compra!</h1>
        <p className="mt-3 text-sm text-stone-500">Tu pedido KÉFIRÚ ya está confirmado.</p>
        <div className="mt-7 rounded-2xl bg-cream p-5 text-left">
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 pb-4 text-sm">
            <span className="text-stone-500">Número de orden</span>
            <strong className="max-w-[58%] truncate text-forest-dark">{order._id}</strong>
          </div>
          {order.items.map((item) => (
            <div className="flex justify-between gap-3 pt-3 text-sm" key={item.product}>
              <span className="text-stone-600">{item.quantity} × {item.flavor}</span>
              <strong className="text-forest-dark">{formatCop(item.unitPrice * item.quantity)}</strong>
            </div>
          ))}
          <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-sm">
            <strong className="text-forest-dark">Total pagado</strong>
            <strong className="text-forest">{formatCop(order.total)}</strong>
          </div>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-xl bg-sky-50 p-4 text-left">
          <Snowflake className="mt-0.5 shrink-0 text-sky-700" size={18} />
          <p className="text-xs leading-5 text-sky-900">Tu pedido se entrega refrigerado. Mantén las gomitas a 4 °C para cuidar sus cultivos vivos.</p>
        </div>
        <Link className="button-primary mt-7" to="/tienda">Volver a la tienda <ArrowRight size={17} /></Link>
      </section>
    </div>
  )
}

export default function CheckoutPage() {
  const { user, token } = useAuth()
  const { items, subtotal, clearCart } = useCart()
  const [shippingAddress, setShippingAddress] = useState({
    name: user.name,
    phone: '',
    address: '',
    city: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('tarjeta')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [declined, setDeclined] = useState(false)
  const [order, setOrder] = useState(null)

  function updateAddress(event) {
    setShippingAddress((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function simulateRejectedPayment() {
    setError('')
    setDeclined(true)
  }

  async function simulateApprovedPayment(event) {
    event.preventDefault()
    setProcessing(true)
    setError('')
    setDeclined(false)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
          shippingAddress,
          paymentMethod,
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.message || 'No pudimos crear tu orden.')
      }
      setOrder(result)
      clearCart()
    } catch (submitError) {
      console.error('No se pudo guardar la orden aprobada.', submitError)
      setError(submitError.message)
    } finally {
      setProcessing(false)
    }
  }

  if (order) return <main className="min-h-[65vh] bg-cream"><OrderReceipt order={order} /></main>
  if (items.length === 0) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-cream px-5 py-16 text-center">
        <div>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest/10 text-forest"><Leaf size={27} /></span>
          <h1 className="mt-5 font-display text-3xl text-forest-dark">Tu carrito está vacío</h1>
          <p className="mt-2 text-sm text-stone-500">Agrega tus sabores favoritos antes de continuar.</p>
          <Link className="button-primary mt-6" to="/tienda">Explorar sabores</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-[65vh] bg-cream">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-forest-dark" to="/carrito">
          <ArrowLeft size={17} /> Volver al carrito
        </Link>
        <div className="mt-6">
          <p className="eyebrow"><span /> ENTREGA REFRIGERADA</p>
          <h1 className="mt-3 font-display text-5xl tracking-[-.06em] text-forest-dark">Finaliza tu compra</h1>
        </div>

        <form className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_390px]" onSubmit={simulateApprovedPayment}>
          <div className="space-y-6">
            <section className="rounded-[22px] border border-stone-200 bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl text-forest-dark">¿A dónde llevamos tus gomitas?</h2>
              <p className="mt-2 flex items-center gap-2 text-xs leading-5 text-stone-500">
                <Snowflake className="shrink-0 text-sky-600" size={16} /> Preparamos una entrega refrigerada para cuidar los cultivos vivos.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="form-field">
                  <span>Nombre de quien recibe</span>
                  <input autoComplete="name" name="name" onChange={updateAddress} required value={shippingAddress.name} />
                </label>
                <label className="form-field">
                  <span>Teléfono</span>
                  <input autoComplete="tel" name="phone" onChange={updateAddress} required type="tel" value={shippingAddress.phone} />
                </label>
                <label className="form-field sm:col-span-2">
                  <span>Dirección</span>
                  <input autoComplete="street-address" name="address" onChange={updateAddress} required value={shippingAddress.address} />
                </label>
                <label className="form-field sm:col-span-2">
                  <span>Ciudad</span>
                  <input autoComplete="address-level2" name="city" onChange={updateAddress} required value={shippingAddress.city} />
                </label>
              </div>
            </section>

            <section className="rounded-[22px] border border-stone-200 bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl text-forest-dark">Método de pago</h2>
              <p className="mt-2 text-xs leading-5 text-stone-500">Pasarela de demostración: no se realizará ningún cobro real.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {paymentOptions.map((option) => {
                  const Icon = option.icon
                  return (
                    <label className={`payment-option ${paymentMethod === option.value ? 'payment-option-selected' : ''}`} key={option.value}>
                      <input
                        checked={paymentMethod === option.value}
                        name="paymentMethod"
                        onChange={() => setPaymentMethod(option.value)}
                        type="radio"
                        value={option.value}
                      />
                      <span className="payment-option-icon">{typeof Icon === 'string' ? Icon : <Icon size={18} />}</span>
                      <span><strong>{option.label}</strong><small>{option.detail}</small></span>
                    </label>
                  )
                })}
              </div>
            </section>

            {error && <p className="form-error" role="alert">{error}</p>}
            {declined && (
              <p className="payment-declined" role="alert">
                Pago rechazado. No se creó la orden y tu carrito sigue intacto; puedes intentar de nuevo.
              </p>
            )}
          </div>

          <aside className="rounded-[22px] border border-stone-200 bg-white p-6 sm:p-7">
            <h2 className="font-display text-2xl text-forest-dark">Resumen del pedido</h2>
            <div className="mt-5 space-y-4 border-b border-stone-100 pb-5">
              {items.map((item) => (
                <div className="flex justify-between gap-4 text-sm" key={item.productId}>
                  <span className="text-stone-500">{item.quantity} × {item.flavor}</span>
                  <strong className="whitespace-nowrap text-forest-dark">{formatCop(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-between text-sm">
              <span className="text-stone-500">Subtotal</span><strong className="text-forest-dark">{formatCop(subtotal)}</strong>
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-stone-500">Envío refrigerado</span><span className="text-xs text-stone-400">Se coordina al entregar</span>
            </div>
            <div className="mt-5 flex justify-between border-t border-stone-100 pt-4">
              <strong className="text-forest-dark">Total</strong><strong className="text-lg text-forest">{formatCop(subtotal)}</strong>
            </div>
            <div className="mt-6 space-y-3">
              <button className="button-primary w-full" disabled={processing} type="submit">
                {processing ? 'Procesando…' : 'Simular pago aprobado'} {!processing && <Check size={17} />}
              </button>
              <button className="payment-reject-button" disabled={processing} onClick={simulateRejectedPayment} type="button">
                Simular pago rechazado
              </button>
            </div>
            <p className="mt-4 text-center text-[11px] leading-5 text-stone-400">Tu compra se conserva refrigerada a 4 °C.</p>
          </aside>
        </form>
      </div>
    </main>
  )
}
