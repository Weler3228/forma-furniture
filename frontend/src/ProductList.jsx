import { content } from './content'

const currency = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
})

export default function ProductList({ products }) {
  if (!products.length) return <p className="empty">{content.empty}</p>

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          <img className={product.imageFormat} src={product.image} alt={product.alt} />
          <div className="details">
            <h3>{product.name}</h3>
            <span>{currency.format(product.priceGrosz / 100)}</span>
          </div>
          <p>{content.dimensions}</p>
          <p>{product.width} × {product.depth} × {product.height} cm</p>
        </li>
      ))}
    </ul>
  )
}
