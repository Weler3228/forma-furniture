import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useRevalidator, useRouteLoaderData } from 'react-router-dom'
import { api } from './api'
import { content } from './content'
import { formatMoney } from './catalog'
import PageMeta from './PageMeta'
import './Account.css'

const statuses = {
  New: 'Nowe', Confirmed: 'Potwierdzone', InPreparation: 'W przygotowaniu',
  Shipped: 'Wysłane', Completed: 'Zrealizowane', Cancelled: 'Anulowane',
}

export function AccountGate({ admin, children }) {
  const user = useRouteLoaderData('store')
  if (!user.email) return <Navigate to="/logowanie" replace />
  if (admin && !user.isAdmin) return <Navigate to="/konto" replace />
  return children
}

export function Access({ register = false }) {
  const navigate = useNavigate()
  const { revalidate } = useRevalidator()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const title = register ? 'Załóż konto' : 'Zaloguj się'

  async function submit(event) {
    event.preventDefault()
    const { email, password } = event.currentTarget.elements
    setMessage('')
    setBusy(true)
    try {
      const result = await api(register ? '/auth/register' : '/auth/login', 'POST',
        { email: email.value.trim(), password: password.value })
      password.value = ''
      if (register) setMessage(result.message)
      else {
        await revalidate()
        navigate('/konto', { replace: true })
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="shop-page access">
      <PageMeta title={title} />
      <h1>{title}</h1>
      <p>Użyj testowego adresu e-mail i unikalnego hasła do tej demonstracji.</p>
      <form onSubmit={submit}>
        <label>Adres e-mail<input type="email" name="email" required autoComplete="username" /></label>
        <label>Hasło<input type="password" name="password" required maxLength={128}
          autoComplete={register ? 'new-password' : 'current-password'} /></label>
        {register && <p>Minimum 12 znaków, mała i wielka litera, cyfra i znak specjalny.</p>}
        <p role="status">{message}</p>
        <button type="submit" disabled={busy}>{busy ? (register ? 'Tworzenie konta…' : 'Logowanie…') : title}</button>
      </form>
      {register ? <Link to="/logowanie">Zaloguj się</Link> : <Link to="/rejestracja">Załóż konto</Link>}
    </section>
  )
}

function Records({ admin = false }) {
  const [data, setData] = useState(null)
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)
  const { revalidate } = useRevalidator()

  useEffect(() => {
    let current = true
    async function load() {
      try {
        const orders = await api(admin ? '/admin/orders' : '/orders/my')
        const products = admin ? await api('/admin/products') : []
        if (current) setData({ orders, products })
      } catch (error) {
        if (current) setMessage(error.message)
      }
    }
    load()
    return () => { current = false }
  }, [admin, version])

  async function update(path, body) {
    try {
      await api('/admin/' + path, 'PUT', body)
      setMessage('Zapisano zmiany.')
      setVersion(value => value + 1)
      revalidate()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <>
      {message && <p role="status">{message}</p>}
      {!data && (message ? <button className="action" onClick={() => {
        setMessage('')
        setVersion(version + 1)
      }}>{content.retry}</button> : <p role="status">Wczytywanie…</p>)}
      {data && !data.orders.length && <p>Brak zamówień.</p>}
      {data?.orders.map(order => (
        <details key={order.id}>
          <summary>DEMO-{order.id.slice(0, 8).toUpperCase()} · {statuses[order.status]} · {formatMoney(order.totalInGrosze)}</summary>
          {order.items.map(item => (
            <p key={item.variantId}>{item.name} · {item.finish} · {item.quantity} × {formatMoney(item.unitPriceInGrosze)}</p>
          ))}
          <p>Dostawa · {formatMoney(order.deliveryCost)}</p>
          {admin && <form onSubmit={event => {
            event.preventDefault()
            update('orders/' + order.id + '/status', { status: event.currentTarget.elements.status.value })
          }}>
            <label>Status<select name="status" defaultValue={order.status}>
              {Object.entries(statuses).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
            </select></label>
            <button type="submit">Zapisz</button>
          </form>}
        </details>
      ))}
      {admin && <h2>Stany magazynowe</h2>}
      {data?.products.map(product => (
        <details key={product.id}>
          <summary>{product.name}</summary>
          {product.variants.map(variant => (
            <form key={variant.id} onSubmit={event => {
              event.preventDefault()
              update('products/' + product.id + '/stock', {
                variantId: variant.id, stockQuantity: event.currentTarget.elements.stock.valueAsNumber,
              })
            }}>
              <label>{variant.name}<input name="stock" type="number" min="0" max="1000000" required defaultValue={variant.stockQuantity} /></label>
              <button type="submit">Zapisz</button>
            </form>
          ))}
        </details>
      ))}
    </>
  )
}

export function Account() {
  const user = useRouteLoaderData('store')
  const { revalidate } = useRevalidator()
  const [error, setError] = useState('')
  async function logout() {
    try {
      await api('/auth/logout', 'POST')
      revalidate()
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <section className="shop-page records">
      <PageMeta title="Moje konto" />
      <h1>Moje konto</h1>
      <p>{user.email}</p>
      {user.isAdmin && <Link className="clear" to="/admin">Administracja</Link>}
      <button className="clear" onClick={logout}>Wyloguj się</button>
      {error && <p role="alert">{error}</p>}
      <h2>Moje zamówienia</h2>
      <Records />
    </section>
  )
}

export function Admin() {
  return (
    <section className="shop-page records">
      <PageMeta title="Administracja" />
      <h1>Administracja</h1>
      <h2>Zamówienia</h2>
      <Records admin />
    </section>
  )
}
