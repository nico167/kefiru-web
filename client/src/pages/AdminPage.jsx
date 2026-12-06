import { useEffect, useState } from 'react'
import { Edit3, PackagePlus, Save, Trash2, X } from 'lucide-react'
import { useAuth } from '../useAuth'
import { formatCop } from '../lib/formatCurrency'

const emptyProduct = {
  name: '',
  flavor: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
}

async function getCatalog(signal) {
  const response = await fetch('/api/products', { signal })
  const products = await response.json()
  if (!response.ok || !Array.isArray(products)) {
    throw new Error(products.message || 'No pudimos cargar el catálogo.')
  }
  return products
}

export default function AdminPage() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [newProduct, setNewProduct] = useState(emptyProduct)
  const [editingId, setEditingId] = useState(null)
  const [editProduct, setEditProduct] = useState(emptyProduct)
  const [confirmingId, setConfirmingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getCatalog(controller.signal)
      .then(setProducts)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') {
          console.error('No se pudo cargar el catálogo para administración.', loadError)
          setError(loadError.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  async function sendProductRequest(path, method, product) {
    const response = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(product ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(product ? { body: JSON.stringify(product) } : {}),
    })
    const result = await response.json()
    if (!response.ok) {
      throw new Error(result.message || 'No pudimos guardar los cambios del producto.')
    }
    return result
  }

  function updateForm(setForm, event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function createProduct(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const created = await sendProductRequest('/api/products', 'POST', {
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
      })
      setProducts((current) => [...current, created])
      setNewProduct(emptyProduct)
      setNotice(`${created.flavor} se agregó al catálogo.`)
    } catch (saveError) {
      console.error('No se pudo crear el producto.', saveError)
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  function beginEdit(product) {
    setEditingId(product._id)
    setEditProduct({
      name: product.name,
      flavor: product.flavor,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl || '',
    })
    setError('')
    setNotice('')
  }

  async function saveProduct(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const updated = await sendProductRequest(`/api/products/${editingId}`, 'PUT', {
        ...editProduct,
        price: Number(editProduct.price),
        stock: Number(editProduct.stock),
      })
      setProducts((current) => current.map((product) => product._id === updated._id ? updated : product))
      setNotice(`${updated.flavor} se actualizó correctamente.`)
      setEditingId(null)
    } catch (saveError) {
      console.error('No se pudo actualizar el producto.', saveError)
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product) {
    if (confirmingId !== product._id) {
      setConfirmingId(product._id)
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await sendProductRequest(`/api/products/${product._id}`, 'DELETE')
      setProducts((current) => current.filter((item) => item._id !== product._id))
      setConfirmingId(null)
      setNotice(`${product.flavor} se eliminó del catálogo.`)
    } catch (deleteError) {
      console.error('No se pudo eliminar el producto.', deleteError)
      setError(deleteError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-cream">
      <section className="store-banner">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
          <p className="eyebrow"><span /> GESTIÓN DEL CATÁLOGO</p>
          <h1 className="mt-4 font-display text-5xl tracking-[-.06em] text-forest-dark">Panel admin</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600">Crea sabores y mantén actualizados los precios, el inventario y la información del producto.</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-9 sm:px-8 lg:grid-cols-[350px_1fr] lg:px-10">
        <section className="rounded-[22px] border border-stone-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest/10 text-forest"><PackagePlus size={20} /></span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-stone-400">NUEVO PRODUCTO</p>
              <h2 className="font-display text-xl text-forest-dark">Agregar sabor</h2>
            </div>
          </div>
          <form className="mt-5 space-y-3.5" onSubmit={createProduct}>
            <label className="form-field"><span>Nombre</span><input maxLength={120} name="name" onChange={(event) => updateForm(setNewProduct, event)} required value={newProduct.name} /></label>
            <label className="form-field"><span>Sabor</span><input maxLength={60} name="flavor" onChange={(event) => updateForm(setNewProduct, event)} required value={newProduct.flavor} /></label>
            <label className="form-field"><span>Descripción</span><textarea maxLength={1000} name="description" onChange={(event) => updateForm(setNewProduct, event)} required rows={3} value={newProduct.description} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="form-field"><span>Precio (COP)</span><input min="1" name="price" onChange={(event) => updateForm(setNewProduct, event)} required type="number" value={newProduct.price} /></label>
              <label className="form-field"><span>Stock</span><input min="0" name="stock" onChange={(event) => updateForm(setNewProduct, event)} required type="number" value={newProduct.stock} /></label>
            </div>
            <label className="form-field"><span>URL de imagen (opcional)</span><input name="imageUrl" onChange={(event) => updateForm(setNewProduct, event)} value={newProduct.imageUrl} /></label>
            <button className="button-primary mt-2 w-full" disabled={saving} type="submit">
              <PackagePlus size={17} /> {saving ? 'Guardando…' : 'Crear sabor'}
            </button>
          </form>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-stone-400">PRODUCTOS ACTIVOS</p>
              <h2 className="mt-1 font-display text-2xl text-forest-dark">Catálogo <span className="text-base text-stone-400">({products.length})</span></h2>
            </div>
          </div>
          {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
          {notice && <p className="mb-4 rounded-xl border border-forest/15 bg-white p-3 text-sm text-forest" role="status">{notice}</p>}
          {loading && <p className="rounded-2xl bg-white p-7 text-center text-sm text-stone-500">Cargando catálogo…</p>}
          {!loading && !error && products.length === 0 && <p className="rounded-2xl bg-white p-7 text-center text-sm text-stone-500">No hay productos en el catálogo.</p>}
          <div className="space-y-4">
            {products.map((product) => (
              <article className="rounded-[20px] border border-stone-200 bg-white p-5 sm:p-6" key={product._id}>
                {editingId === product._id ? (
                  <form className="space-y-3" onSubmit={saveProduct}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xl text-forest-dark">Editar {product.flavor}</h3>
                      <button aria-label={`Cancelar edición de ${product.flavor}`} className="grid h-9 w-9 place-items-center rounded-full text-stone-400 hover:bg-stone-100" onClick={() => setEditingId(null)} type="button"><X size={18} /></button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="form-field"><span>Nombre</span><input maxLength={120} name="name" onChange={(event) => updateForm(setEditProduct, event)} required value={editProduct.name} /></label>
                      <label className="form-field"><span>Sabor</span><input maxLength={60} name="flavor" onChange={(event) => updateForm(setEditProduct, event)} required value={editProduct.flavor} /></label>
                      <label className="form-field sm:col-span-2"><span>Descripción</span><textarea maxLength={1000} name="description" onChange={(event) => updateForm(setEditProduct, event)} required rows={2} value={editProduct.description} /></label>
                      <label className="form-field"><span>Precio (COP)</span><input min="1" name="price" onChange={(event) => updateForm(setEditProduct, event)} required type="number" value={editProduct.price} /></label>
                      <label className="form-field"><span>Stock</span><input min="0" name="stock" onChange={(event) => updateForm(setEditProduct, event)} required type="number" value={editProduct.stock} /></label>
                      <label className="form-field sm:col-span-2"><span>URL de imagen (opcional)</span><input name="imageUrl" onChange={(event) => updateForm(setEditProduct, event)} value={editProduct.imageUrl} /></label>
                    </div>
                    <button className="button-primary mt-1" disabled={saving} type="submit"><Save size={16} /> Guardar cambios</button>
                  </form>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-forest">{product.flavor} · {product.stock} en inventario</p>
                      <h3 className="mt-1 truncate font-display text-xl text-forest-dark">{product.name}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-stone-500">{product.description}</p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <strong className="text-sm text-forest-dark">{formatCop(product.price)}</strong>
                      <button aria-label={`Editar ${product.flavor}`} className="admin-icon-button" onClick={() => beginEdit(product)} type="button"><Edit3 size={16} /></button>
                      {confirmingId === product._id ? (
                        <div className="flex items-center gap-2">
                          <button className="rounded-full bg-rose-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-60" disabled={saving} onClick={() => deleteProduct(product)} type="button">Confirmar</button>
                          <button aria-label={`Cancelar eliminación de ${product.flavor}`} className="admin-icon-button" onClick={() => setConfirmingId(null)} type="button"><X size={16} /></button>
                        </div>
                      ) : (
                        <button aria-label={`Eliminar ${product.flavor}`} className="admin-icon-button admin-delete-button" disabled={saving} onClick={() => deleteProduct(product)} type="button"><Trash2 size={16} /></button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
