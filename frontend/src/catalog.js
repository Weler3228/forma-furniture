import { api, listProducts } from './api'

export let products = []
export let categories = []
export let deliveryOptions = []

export async function loadStore() {
  const [items, groups, user, options] = await Promise.all([listProducts(), api('/categories'), api('/auth/me'), api('/delivery')])
  deliveryOptions = options
  products = items
  categories = groups.map(group => group.name)
  return user
}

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

export async function catalogLoader({ request, params }) {
  const query = new URL(request.url).searchParams
  const category = params.slug || query.get('kategoria')
  const search = query.get('q')?.trim()
  const width = parseWidth(query.get('max') || '')
  const sort = query.get('sort')
  const filters = {}
  if (category) filters.category = category
  if (search) filters.search = search
  if (width > 0) filters.maxWidth = width
  if (['asc', 'desc'].includes(sort)) filters.sort = 'price-' + sort
  return listProducts(filters)
}

export function unitPrice(product, finish) {
  const variant = product.variants.find(item => item.name === finish)
  return product.priceGrosz + (variant?.additionalPriceInGrosze || 0)
}

const currency = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

export function availableQuantity(product, finish, cart = []) {
  const variant = product.variants.find(item => item.name === finish)
  const row = cart.find(item => item.id === product.id && item.finish === finish)
  return Math.max(0, Math.min(variant?.stockQuantity || 0, 1000) - (row?.quantity || 0))
}

export function formatMoney(grosz) {
  return currency.format(grosz / 100)
}

export function price(product, finish) {
  return formatMoney(unitPrice(product, finish))
}

export function dimensions(product) {
  return [product.width, product.depth, product.height].join(' × ') + ' cm'
}
