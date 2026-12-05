import { useEffect, useState } from 'react'
import { CartContext } from './cartContext'

const CART_STORAGE_KEY = 'kefiru-cart'

function readStoredCart() {
  const storedCart = localStorage.getItem(CART_STORAGE_KEY)
  if (!storedCart) return []

  try {
    const parsedCart = JSON.parse(storedCart)
    if (!Array.isArray(parsedCart)) {
      throw new TypeError('El carrito guardado debe ser una lista.')
    }

    return parsedCart.filter((item) =>
      item &&
      typeof item.productId === 'string' &&
      typeof item.name === 'string' &&
      typeof item.flavor === 'string' &&
      Number.isFinite(item.price) &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity > 0 &&
      Number.isSafeInteger(item.stock) &&
      item.stock >= item.quantity,
    )
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      console.error('No se pudo restaurar el carrito guardado.', error)
      localStorage.removeItem(CART_STORAGE_KEY)
      return []
    }
    throw error
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart)

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (product, quantity) => {
    const productId = product._id || product.id
    if (!productId || !Number.isSafeInteger(quantity) || quantity < 1) {
      return false
    }

    const currentItem = items.find((item) => item.productId === productId)
    const newQuantity = (currentItem?.quantity || 0) + quantity
    if (newQuantity > product.stock) {
      return false
    }

    const updatedItem = {
      productId,
      name: product.name,
      flavor: product.flavor,
      description: product.description,
      price: product.price,
      stock: product.stock,
      quantity: newQuantity,
    }

    setItems((currentItems) => {
      return currentItems.some((item) => item.productId === productId)
        ? currentItems.map((item) => item.productId === productId ? updatedItem : item)
        : [...currentItems, updatedItem]
    })
    return true
  }

  const updateQuantity = (productId, quantity) => {
    setItems((currentItems) => currentItems.map((item) => {
      if (item.productId !== productId) return item
      return {
        ...item,
        quantity: Math.max(1, Math.min(item.stock, Math.floor(quantity))),
      }
    }))
  }

  const removeItem = (productId) => {
    setItems((currentItems) => currentItems.filter((item) => item.productId !== productId))
  }

  const clearCart = () => setItems([])

  const value = {
    items,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
