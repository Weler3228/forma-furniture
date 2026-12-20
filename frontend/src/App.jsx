import { useRef, useState } from 'react'
import { content } from './content'
import { products } from './data/products'
import WidthFilter from './WidthFilter'
import ProductList from './ProductList'
import './App.css'

function filterByWidth(items, maxWidth) {
  if (maxWidth === null) return items
  return items.filter(product => product.width <= maxWidth)
}

export default function App() {
  const [maxWidth, setMaxWidth] = useState(null)
  const collection = useRef(null)
  const matches = filterByWidth(products, maxWidth)

  function applyWidth(width) {
    setMaxWidth(width)
    collection.current.focus({ preventScroll: true })
    collection.current.scrollIntoView()
  }

  return (
    <>
      <header>
        <strong>{content.brand}</strong>
        <a href="#kolekcja">{content.collection} <span aria-hidden="true">↓</span></a>
      </header>
      <main>
        <section className="hero">
          <div>
            <h1>{content.title}</h1>
            <p>{content.intro}</p>
            <WidthFilter onApply={applyWidth} />
          </div>
          <img src="/images/room.jpg" alt={content.roomAlt} />
        </section>

        <section id="kolekcja" ref={collection} tabIndex={-1} aria-labelledby="heading">
          <div className="summary">
            <h2 id="heading">{content.collection}</h2>
            <p role="status" aria-atomic="true">
              {maxWidth !== null && <span>{content.limit} {maxWidth.toLocaleString('pl-PL', { maximumSignificantDigits: 17 })} cm · </span>}
              {content.results} {matches.length}
            </p>
            {maxWidth !== null && (
              <button type="reset" form="width-filter">{content.clear}</button>
            )}
          </div>
          <ProductList products={matches} />
        </section>
      </main>
      <footer>{content.note}</footer>
    </>
  )
}
