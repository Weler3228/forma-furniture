import { Link } from 'react-router-dom'
import { useShop } from './useShop'
import { summarizeCart } from './order'
import { Quantity, RemoveButton } from './ShopControls'
import { dimensions, price, formatMoney, findProduct, availableQuantity } from './catalog'
import { content } from './content'
import ProductList from './ProductList'
import PageMeta from './PageMeta'
import Icon from './Icon'

function ContinueShopping() {
  return <Link className="action" to="/katalog"><Icon name="back" />{content.continue}</Link>
}

export function EmptyList({ title, hint }) {
  return (
    <section className="shop-page empty-list">
      <PageMeta title={title} description={hint} />
      <h1>{title}</h1>
      <p>{hint}</p>
      <ContinueShopping />
    </section>
  )
}

export function FavoritesPage() {
  const { favorites } = useShop()
  const saved = favorites.map(findProduct).filter(Boolean)
  if (!saved.length) return <EmptyList title={content.favorites} hint={content.emptyFavorites} />

  return (
    <section className="shop-page">
      <PageMeta title={content.favorites} description={content.favoriteHint} />
      <h1>{content.favorites}</h1>
      <ProductList products={saved} inFavorites />
    </section>
  )
}

export function CartPage() {
  const { cart, changeQuantity } = useShop()
  if (!cart.length) return <EmptyList title={content.cart} hint={content.emptyCart} />

  const { lines, total } = summarizeCart(cart)

  return (
    <section className="shop-page">
      <PageMeta title={content.cart} description={content.cartHint} />
      <h1>{content.cart}</h1>
      <ul className="cart">
        {lines.map(({ row, product, subtotal }, index) => (
          <li key={row.id + ':' + row.finish}>
            <Link to={'/produkt/' + product.slug} state={{ fromList: true, finish: row.finish }}>
              <img src={product.image} alt={product.alt} loading={index < 2 ? 'eager' : 'lazy'} />
              <div>
                <h2>{product.name}</h2>
                <p>{content.finish} · {row.finish}</p>
                <p>{dimensions(product)}</p>
                <p>{price(product, row.finish)} / {content.unit}</p>
              </div>
            </Link>
            <Quantity max={availableQuantity(product, row.finish)} value={row.quantity} label={product.name + ' · ' + row.finish}
              onChange={value => changeQuantity(row, value)} />
            <b>{formatMoney(subtotal)}</b>
            <RemoveButton row={row} name={product.name} />
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <div>
          <p aria-live="polite">{content.total} <b>{formatMoney(total)}</b></p>
          <Link className="action" to="/checkout">{content.checkoutLink}<Icon /></Link>
        </div>
        <Link className="clear" to="/katalog"><Icon name="back" />{content.continue}</Link>
      </div>
    </section>
  )
}
