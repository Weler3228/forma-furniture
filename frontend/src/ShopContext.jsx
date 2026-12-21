import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ShopContext } from './useShop'
import { findProduct } from './catalog'
import { content } from './content'


const storageKey = 'forma.shop.v1'

function saveShop(shop, onError) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(shop))
  } catch {
    onError()
  }
}

function sameVariant(item, id, finish) {
  return item.id === id && item.finish === finish
}

function loadShop() {
  const cart = []
  const favorites = []
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved?.favorites)) {
      for (const id of saved.favorites) {
        if (findProduct(id) && !favorites.includes(id)) {
          favorites.push(id)
        }
      }
    }
    if (Array.isArray(saved?.cart)) {
      for (const row of saved.cart) {
        const product = findProduct(row?.id)
        if (!product || !product.finishes.includes(row.finish)) continue
        const { id, finish, quantity } = row
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) continue
        if (!cart.some(item => sameVariant(item, id, finish))) {
          cart.push({ id, finish, quantity })
        }
      }
    }
  } catch {
    // Invalid JSON or unavailable storage should not block the catalog.
  }
  return { cart, favorites }
}

export default function ShopProvider({ children }) {
  const { key } = useLocation()
  const [shop, setShop] = useState(loadShop)
  const cart = shop.cart.filter(row => findProduct(row.id)?.finishes.includes(row.finish))
  const favorites = shop.favorites.filter(findProduct)
  const [notice, setNotice] = useState(null)
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    saveShop(shop, () => setStorageError(true))
  }, [shop])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 2600)
    return () => clearTimeout(timer)
  }, [notice])

  function toggleFavorite(id) {
    setShop(current => {
      const favorites = current.favorites.includes(id)
        ? current.favorites.filter(value => value !== id)
        : [...current.favorites, id]
      return { ...current, favorites }
    })
  }

  function addToCart(product, finish, quantity, move = false) {
    const { id } = product
    setShop(current => {
      const exists = current.cart.some(item => sameVariant(item, id, finish))
      const cart = exists
        ? current.cart.map(item => sameVariant(item, id, finish)
          ? { ...item, quantity: item.quantity + quantity }
          : item)
        : [...current.cart, { id, finish, quantity }]
      const favorites = move ? current.favorites.filter(value => value !== id) : current.favorites
      return { cart, favorites }
    })
    setNotice({ name: product.name, quantity, key })
  }

  function changeQuantity(row, quantity) {
    setShop(current => {
      const cart = quantity === 0
        ? current.cart.filter(item => item !== row)
        : current.cart.map(item => item === row ? { ...item, quantity } : item)
      return { ...current, cart }
    })
  }

  function clearCart() {
    setShop(current => ({ ...current, cart: [] }))
  }

  return (
    <ShopContext.Provider value={{ cart, favorites, toggleFavorite, addToCart, changeQuantity, clearCart }}>
      {storageError && <p className="demo" role="alert">{content.storageError}</p>}
      {children}
      <div role="status" aria-atomic="true" className="notice">
        {notice?.key === key && <p>{content.added} · {notice.name} × {notice.quantity}</p>}
      </div>
    </ShopContext.Provider>
  )
}
