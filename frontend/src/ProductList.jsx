import { Link } from 'react-router-dom'
import { content } from './content'
import { dimensions, price } from './catalog'

export default function ProductList({ products, related = false }) {
  if (!products.length) return <p className="empty">{content.empty}</p>

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          <Link to={'/produkt/' + product.id} state={{ fromList: !related }}>
            <img className={product.imageFormat} src={product.image} alt={product.alt} />
            <div className="details">
              <h3>{product.name}</h3>
              <span>{price(product)}</span>
            </div>
            <p>{content.dimensions}</p>
            <p>{dimensions(product)}</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
