import { products } from './data/products'

export const categories = [...new Set(products.map(product => product.category))]

export function findProduct(id) {
  return products.find(product => product.id === id)
}

export function relatedProducts(product) {
  const category = product.category === 'Fotele' ? 'Sofy' : product.category
  return products
    .filter(item => item.id !== product.id && item.category === category)
    .sort((a, b) => Math.abs(a.width - product.width) - Math.abs(b.width - product.width))
    .slice(0, 3)
}

export function slug(name) {
  return name.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '')
}

export function catalogUrl(params, changes) {
  const next = new URLSearchParams(params)
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value)
    else next.delete(key)
  }
  return next.size ? '/katalog?' + next : '/katalog'
}

export function parseWidth(text) {
  const value = text.trim().replace(',', '.')
  if (!value) return null
  const width = Number(value)
  if (!/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(width) || width <= 0) return NaN
  return width
}

export function selectProducts(query, category, maxWidth, order) {
  const phrase = query.trim().toLocaleLowerCase('pl')
  const matches = products.filter(product =>
    (maxWidth === null || product.width <= maxWidth) &&
    (!category || product.category === category) &&
    product.name.toLocaleLowerCase('pl').includes(phrase)
  )
  if (order === 'asc') matches.sort((a, b) => a.priceGrosz - b.priceGrosz)
  if (order === 'desc') matches.sort((a, b) => b.priceGrosz - a.priceGrosz)
  return matches
}

const currency = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

export function formatMoney(grosz) {
  return currency.format(grosz / 100)
}

export function price(product) {
  return formatMoney(product.priceGrosz)
}

export function dimensions(product) {
  return [product.width, product.depth, product.height].join(' × ') + ' cm'
}
