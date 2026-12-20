import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { content } from './content'
import { products } from './data/products'
import Header from './Header'
import WidthFilter from './WidthFilter'
import ProductList from './ProductList'
import Icon from './Icon'
import './App.css'

export default function App() {
  const { pathname } = useLocation()
  return (
    <>
      <Header />
      <main key={pathname}><Outlet /></main>
      <footer>{content.note}</footer>
      <ScrollRestoration />
    </>
  )
}

export function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>{content.title}</h1>
          <p>{content.intro}</p>
          <WidthFilter />
        </div>
        <img src="/images/room.jpg" alt={content.roomAlt} />
      </section>
      <section>
        <h2 className="summary">{content.featured}</h2>
        <ProductList products={products.slice(0, 6)} />
        <Link className="action more" to="/katalog">{content.more}<Icon /></Link>
      </section>
    </>
  )
}

export function NotFound() {
  return (
    <section className="empty">
      <h1>{content.missing}</h1>
      <Link className="action" to="/katalog">{content.more}<Icon /></Link>
    </section>
  )
}
