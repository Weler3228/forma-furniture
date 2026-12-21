import { findProduct, unitPrice } from './catalog'

export function summarizeCart(cart, deliveryCost = 0) {
  const lines = cart.map(row => {
    const product = findProduct(row.id)
    return { row, product, subtotal: unitPrice(product, row.finish) * row.quantity }
  })
  const goods = lines.reduce((sum, line) => sum + line.subtotal, 0)
  return { lines, goods, total: goods + deliveryCost }
}

export function validField(id, input) {
  const value = input.value.trim()
  switch (id) {
    case 'email':
      return input.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    case 'phone':
      return /^(?:\+48)?\d{9}$/.test(value.replace(/[\s()-]/g, ''))
    case 'street':
      return /\p{L}/u.test(value) && /\d/.test(value)
    case 'postal':
      return /^\d{2}-\d{3}$/.test(value)
    default:
      return /^\p{L}[\p{L}\p{M} .’'-]*$/u.test(value)
  }
}
