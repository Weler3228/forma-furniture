import { Link } from 'react-router-dom'
import { useShop } from './useShop'
import { Quantity, RemoveButton } from './ShopControls'
import { products } from './data/products'
import { dimensions, price, formatMoney } from './catalog'
import { content } from './content'
import ProductList from './ProductList'
import Icon from './Icon'

function ContinueShopping() {
  return <Link className="action" to="/katalog"><Icon name="back" />{content.continue}</Link>
}

function EmptyList({ title, hint }) {
  return (
    <section className="shop-page empty-list">
      <h1>{title}</h1>
      <p>{hint}</p>
      <ContinueShopping />
    </section>
  )
}

export function FavoritesPage() {
  const { favorites } = useShop()
  const saved = favorites.map(id => products.find(product => product.id === id))
  if (!saved.length) return <EmptyList title={content.favorites} hint={content.emptyFavorites} />

  return (
    <section className="shop-page">
      <h1>{content.favorites}</h1>
      <ProductList products={saved} inFavorites />
    </section>
  )
}

export function CartPage() {
  const { cart, changeQuantity } = useShop()
  if (!cart.length) return <EmptyList title={content.cart} hint={content.emptyCart} />

  const lines = cart.map(row => {
    const product = products.find(item => item.id === row.id)
    return { row, product, subtotal: product.priceGrosz * row.quantity }
  })
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0)

  return (
    <section className="shop-page">
      <h1>{content.cart}</h1>
      <ul className="cart">
        {lines.map(({ row, product, subtotal }) => (
          <li key={row.id + ':' + row.finish}>
            <Link to={'/produkt/' + row.id} state={{ fromList: true, finish: row.finish }}>
              <img src={product.image} alt={product.alt} />
              <div>
                <h2>{product.name}</h2>
                <p>{content.finish} · {row.finish}</p>
                <p>{dimensions(product)}</p>
                <p>{price(product)} / {content.unit}</p>
              </div>
            </Link>
            <Quantity value={row.quantity} label={product.name + ' · ' + row.finish}
              onChange={value => changeQuantity(row, value)} />
            <b>{formatMoney(subtotal)}</b>
            <RemoveButton row={row} name={product.name} />
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <p aria-live="polite">{content.total} <b>{formatMoney(total)}</b></p>
        <ContinueShopping />
      </div>
    </section>
  )
}
