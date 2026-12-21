import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { content, contactFields, addressFields, paymentOptions } from './content'
import { summarizeCart, validField } from './order'
import { api } from './api'
import { deliveryOptions, findProduct, formatMoney } from './catalog'
import { useShop } from './useShop'
import { EmptyList } from './ShopPages'
import PageMeta from './PageMeta'
import Icon from './Icon'
import './Checkout.css'

function OrderSummary({ cart, delivery, editable, receipt }) {
  const { lines, goods, total } = receipt || summarizeCart(cart, delivery.cost)
  return (
    <section className="order-summary">
      <h2>{content.summary}</h2>
      <ul className="order-lines">
        {lines.map(({ row, product, subtotal }, index) => (
          <li key={row.id + ':' + row.finish}>
            <img src={product.image} alt={product.alt} loading={index < 2 ? 'eager' : 'lazy'} />
            <div>
              <h3>{product.name}</h3>
              <p>{row.finish} · {row.quantity} {content.unit}</p>
            </div>
            <b>{formatMoney(subtotal)}</b>
          </li>
        ))}
      </ul>
      {editable && <Link className="clear" to="/koszyk">{content.edit}<Icon /></Link>}
      <dl>
        <dt>{content.goods}</dt><dd>{formatMoney(goods)}</dd>
        <dt>{delivery.label}</dt><dd>{formatMoney(delivery.cost)}</dd>
      </dl>
      <p className="order-total" aria-live="polite" aria-atomic="true">
        {content.total} <b>{formatMoney(total)}</b>
      </p>
    </section>
  )
}

function Fields({ title, fields, errors, onEdit }) {
  return (
    <fieldset className="buyer">
      <legend>{title}</legend>
      <div>
        {fields.map(({ id, label, type, error }) => (
          <div key={id} className={id === 'street' ? 'street' : undefined}>
            <label htmlFor={id}>{label}</label>
            <input id={id} type={type || 'text'} autoComplete="off" required maxLength={120}
              aria-invalid={!!errors[id]} aria-describedby={errors[id] ? id + '-error' : undefined}
              onChange={() => onEdit(id)} />
            {errors[id] && <p id={id + '-error'}>{error}</p>}
          </div>
        ))}
      </div>
    </fieldset>
  )
}

export function Checkout() {
  const { cart, clearCart } = useShop()
  const navigate = useNavigate()
  const submitted = useRef(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')
  const retry = useRef(null) // Keep the same request ID on network retries.
  const [delivery, setDelivery] = useState(deliveryOptions[0])
  const [payment, setPayment] = useState(paymentOptions[0])
  const [errors, setErrors] = useState({})
  const needsAddress = delivery.id !== 'pickup'

  if (!cart.length) return <EmptyList title={content.checkout} hint={content.emptyCart} />

  function onEdit(id) {
    if (errors[id]) setErrors(current => ({ ...current, [id]: false }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitted.current || !cart.length) return
    const form = event.currentTarget
    const fields = needsAddress ? [...contactFields, ...addressFields] : contactFields
    const invalid = {}
    for (const { id } of fields) {
      if (!validField(id, form.elements[id])) invalid[id] = true
    }
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    if (first) {
      form.elements[first].focus()
      return
    }

    submitted.current = true
    setBusy(true)
    setFailure('')
    try {
      // Only product references and delivery are sent, never the form fields.
      const items = cart.map(row => ({
        productId: row.id,
        variantId: findProduct(row.id).variants.find(v => v.name === row.finish).id,
        quantity: row.quantity,
      }))
      const signature = JSON.stringify([delivery.id, items])
      if (retry.current?.signature !== signature) {
        retry.current = { signature, id: crypto.randomUUID() }
        try {
          const pending = JSON.parse(sessionStorage.getItem('forma.pending'))
          if (pending?.signature === signature && typeof pending.id === 'string') retry.current.id = pending.id
          sessionStorage.setItem('forma.pending', JSON.stringify(retry.current))
        } catch {
          // Private sessions may disallow storage. In-memory retries still work.
        }
      }
      const order = await api('/orders', 'POST', {
        requestId: retry.current.id, delivery: delivery.id, items,
      })
      const lines = order.items.map(item => {
        const ref = items.find(entry => entry.variantId === item.variantId)
        const { image, alt } = findProduct(ref.productId)
        return {
          row: { id: ref.productId, finish: item.finish, quantity: item.quantity },
          product: { image, alt, name: item.name },
          subtotal: item.unitPriceInGrosze * item.quantity,
        }
      })
      const receipt = { lines, total: order.totalInGrosze, goods: order.totalInGrosze - order.deliveryCost }
      const number = 'DEMO-' + order.id.slice(0, 8).toUpperCase()
      try {
        sessionStorage.removeItem('forma.pending')
      } catch {
        // Storage is optional.
      }
      form.reset()
      clearCart()
      navigate('/zamowienie/potwierdzenie', {
        replace: true,
        state: { number, receipt, delivery: { ...delivery, cost: order.deliveryCost }, payment },
      })
    } catch (error) {
      submitted.current = false
      setBusy(false)
      setFailure(error.status ? error.message : 'Nie udało się potwierdzić zamówienia. Spróbuj ponownie.')
    }
  }

  return (
    <section className="shop-page">
      <PageMeta title={content.checkout} description={content.warning} />
      <h1>{content.checkout}</h1>
      <p className="demo-note"><b>{content.test}.</b> {content.warning}</p>
      <form className="checkout" noValidate autoComplete="off" onSubmit={handleSubmit}>
        <div className="order-fields">
          <p>{content.required}</p>
          <Fields title={content.buyer} fields={contactFields} errors={errors} onEdit={onEdit} />
          <fieldset className="delivery">
            <legend>{content.shipping}</legend>
            <p>{content.rates}</p>
            {deliveryOptions.map(option => (
              <label key={option.id}>
                <input type="radio" name="delivery" value={option.id}
                  checked={delivery.id === option.id} onChange={() => setDelivery(option)} />
                {option.label}<span>{formatMoney(option.cost)}</span>
              </label>
            ))}
          </fieldset>
          {needsAddress && <Fields title={content.address} fields={addressFields}
            errors={errors} onEdit={onEdit} />}
          <fieldset>
            <legend>{content.payment}</legend>
            {paymentOptions.map(option => (
              <label key={option.id}>
                <input type="radio" name="payment" value={option.id}
                  checked={payment.id === option.id} onChange={() => setPayment(option)} />
                {option.label}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="review">
          <OrderSummary cart={cart} delivery={delivery} editable />
          {failure && <p role="alert">{failure}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Zapisywanie…' : content.submitOrder}<Icon /></button>
        </div>
      </form>
    </section>
  )
}

export function Confirmation() {
  const { state } = useLocation()
  if (!state?.number || !state.receipt?.lines?.length) {
    return <EmptyList title={content.noOrder} hint={content.noOrderHint} />
  }

  return (
    <section className="shop-page receipt">
      <PageMeta title={content.confirmed} description={content.confirmation} />
      <div>
        <h1>{content.confirmed}</h1>
        <p>{content.confirmation}</p>
        <dl>
          <dt>{content.orderNo}</dt><dd>{state.number}</dd>
          <dt>{content.payment}</dt><dd>{state.payment.label}</dd>
        </dl>
      </div>
      <OrderSummary receipt={state.receipt} delivery={state.delivery} />
      <Link className="action" to="/katalog">{content.returnCatalog}<Icon /></Link>
    </section>
  )
}
