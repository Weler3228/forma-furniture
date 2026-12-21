import { useState } from 'react'
import { availableQuantity } from './catalog'
import { useShop } from './useShop'
import { content } from './content'
import Icon from './Icon'

async function removeCard(button, action) {
  const card = button.closest('li')
  if (card && card.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (card.inert) return
    card.inert = true
    const animation = card.animate(
      [{ opacity: 1 }, { opacity: 0, transform: 'translateY(5px)' }],
      { duration: 210, easing: 'ease-out' },
    )
    await animation.finished
  }
  action()
}

export function FavoriteButton({ product, inFavorites }) {
  const { favorites, toggleFavorite } = useShop()
  const saved = favorites.includes(product.id)
  const label = saved ? content.unfavorite : content.favorite

  function handleClick(event) {
    if (inFavorites) removeCard(event.currentTarget, () => toggleFavorite(product.id))
    else toggleFavorite(product.id)
  }

  return (
    <button className="heart" aria-label={label + ' · ' + product.name}
      title={label} aria-pressed={saved} onClick={handleClick}>
      <Icon name="heart" />
    </button>
  )
}

export function Quantity({ value, onChange, label, max = 1000 }) {
  return (
    <div className="quantity" role="group" aria-label={content.quantity + ' · ' + label}>
      <button disabled={value <= 1} aria-label={content.less} onClick={() => onChange(value - 1)}>
        <Icon name="minus" />
      </button>
      <output>{value}</output>
      <button disabled={value >= max} aria-label={content.moreItems} onClick={() => onChange(value + 1)}>
        <Icon name="plus" />
      </button>
    </div>
  )
}

export function MoveToCart({ product }) {
  const { addToCart, cart } = useShop()
  const [finish, setFinish] = useState(product.finishes[0])

  const available = availableQuantity(product, finish, cart)
  return (
    <div className="move">
      <label>{content.finish}
        <select value={finish} onChange={event => setFinish(event.target.value)}>
          {product.finishes.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      {available < 1 && <p role="alert">Brak kolejnych sztuk.</p>}
      <button className="action" disabled={available < 1} onClick={event =>
        removeCard(event.currentTarget, () => addToCart(product, finish, 1, true))}>
        <Icon name="bag" />{content.move}
      </button>
    </div>
  )
}

export function RemoveButton({ row, name }) {
  const { changeQuantity } = useShop()
  return (
    <button className="remove" aria-label={[content.remove, name, row.finish].join(' · ')}
      onClick={event => removeCard(event.currentTarget, () => changeQuantity(row, 0))}>
      <Icon name="close" />{content.remove}
    </button>
  )
}
