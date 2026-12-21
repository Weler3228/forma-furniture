import { useState } from 'react'
import { Link, useLocation, useNavigate, useLoaderData } from 'react-router-dom'
import { content } from './content'
import { dimensions, price, slug, availableQuantity, relatedProducts } from './catalog'
import { NotFound } from './App'
import ProductList from './ProductList'
import PageMeta from './PageMeta'
import Icon from './Icon'
import { useShop } from './useShop'
import { FavoriteButton, Quantity } from './ShopControls'

export default function ProductPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const product = useLoaderData()
  const { addToCart, cart } = useShop()
  const [quantity, setQuantity] = useState(1)
  const [finish, setFinish] = useState(
    product?.finishes.includes(state?.finish) ? state.finish : product?.finishes[0],
  )
  if (!product) return <NotFound />
  const available = availableQuantity(product, finish, cart)
  const variant = product.variants.find(v => v.name === finish)

  return (
    <>
      <PageMeta title={product.name} description={product.description} image={product.image} />
      <div className="crumbs" role="navigation" aria-label={content.breadcrumbs}>
        {state?.fromList && (
          <button onClick={() => navigate(-1)}><Icon name="back" />{content.back}</button>
        )}
        <Link to="/">{content.home}</Link> /
        <Link to="/katalog">{content.collection}</Link> /
        <Link to={'/kategoria/' + slug(product.category)}>{product.category}</Link> /
        <span aria-current="page">{product.name}</span>
      </div>
      <article className="product">
        <img className={product.imageFormat} src={product.image} alt={product.alt} />
        <div>
          <h1>{product.name}</h1>
          <p className="price">{price(product, finish)}</p>
          <p>{product.description}</p>
          <dl>
            <dt>{content.materials}</dt>
            <dd>{variant.material}</dd>
            <dt>{content.dimensions}</dt>
            <dd>{dimensions(product)}</dd>
          </dl>
          <fieldset>
            <legend>{content.finish} · {finish}</legend>
            {product.finishes.map(value => (
              <label key={value}>
                <input type="radio" name="finish" value={value}
                  checked={finish === value} onChange={() => setFinish(value)} />
                {value}
              </label>
            ))}
          </fieldset>
          <p className="offer-note">{content.offerNote}</p>
          {quantity > available && <p role="alert">Możesz jeszcze dodać: {available} szt.</p>}
          <div className="purchase">
            <Quantity max={available} value={quantity} onChange={setQuantity} label={product.name} />
            <button className="action" disabled={quantity > available} onClick={() => addToCart(product, finish, quantity)}>
              <Icon name="bag" />{content.add}
            </button>
            <FavoriteButton product={product} />
          </div>
        </div>
      </article>
      <h2 className="summary">{content.related}</h2>
      <ProductList products={relatedProducts(product)} related />
    </>
  )
}
