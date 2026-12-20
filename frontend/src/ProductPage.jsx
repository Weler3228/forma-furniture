import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { products } from './data/products'
import { content } from './content'
import { dimensions, price, slug } from './catalog'
import { NotFound } from './App'
import ProductList from './ProductList'
import Icon from './Icon'
import { useShop } from './useShop'
import { FavoriteButton, Quantity } from './ShopControls'

export default function ProductPage() {
  const { slug: id } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const product = products.find(item => item.id === id)
  const { addToCart } = useShop()
  const [quantity, setQuantity] = useState(1)
  const [finish, setFinish] = useState(
    product?.finishes.includes(state?.finish) ? state.finish : product?.finishes[0],
  )
  if (!product) return <NotFound />

  const similar = products.filter(item => item.id !== id && item.category === product.category)
  const related = similar.length ? similar : products.filter(item => item.category === 'Sofy')

  return (
    <>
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
        <img src={product.image} alt={product.alt} />
        <div>
          <h1>{product.name}</h1>
          <p className="price">{price(product)}</p>
          <p>{product.description}</p>
          <dl>
            <dt>{content.materials}</dt>
            <dd>{product.materials}</dd>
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
          <div className="purchase">
            <Quantity value={quantity} onChange={setQuantity} label={product.name} />
            <button className="action" onClick={() => addToCart(product, finish, quantity)}>
              <Icon name="bag" />{content.add}
            </button>
            <FavoriteButton product={product} />
          </div>
        </div>
      </article>
      <h2 className="summary">{content.related}</h2>
      <ProductList products={related.slice(0, 3)} related />
    </>
  )
}
