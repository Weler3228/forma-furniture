const base = import.meta.env.VITE_API_URL?.replace(/\/$/, '')

export async function api(path, method = 'GET', body) {
  if (!base) throw new Error('Brak konfiguracji API.')
  const headers = {}
  if (method !== 'GET') {
    headers['X-CSRF'] = (await api('/csrf')).token
    headers['Content-Type'] = 'application/json'
  }
  let response
  try {
    response = await fetch(base + path, {
      method, headers, credentials: 'include', body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Nie udało się połączyć ze sklepem.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || 'Nie udało się wykonać operacji.')
    error.status = response.status
    throw error
  }
  return data
}

export function asProduct(item) {
  return {
    ...item, category: item.category.name, priceGrosz: item.priceInGrosze,
    width: item.widthCm, depth: item.depthCm, height: item.heightCm,
    image: item.imageUrl, finishes: item.variants.map(v => v.name),
  }
}

export async function listProducts(filters = {}) {
  const params = new URLSearchParams({ ...filters, pageSize: 100 })
  const first = await api('/products?' + params)
  const items = first.items
  for (let page = 2; page <= first.totalPages; page++) {
    params.set('page', page)
    items.push(...(await api('/products?' + params)).items)
  }
  return items.map(asProduct)
}

export async function productLoader({ params }) {
  try {
    return asProduct(await api('/products/' + encodeURIComponent(params.slug)))
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}
