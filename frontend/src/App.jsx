import { Link, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom'
import { content } from './content'
import { products } from './catalog'
import Header from './Header'
import WidthFilter from './WidthFilter'
import ProductList from './ProductList'
import Icon from './Icon'
import Footer from './Footer'
import PageMeta from './PageMeta'
import './App.css'

export default function App() {
  const navigation = useNavigation()
  const { pathname } = useLocation()
  return (
    <>
      <a className="skip" href="#main">{content.skip}</a>
      <Header />
      {navigation.state === 'loading' && <div role="status" className="notice"><p>Wczytywanie…</p></div>}
      <main id="main" tabIndex={-1} key={pathname}><Outlet /></main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}

export function Home() {
  return (
    <>
      <PageMeta title={content.title} />
      <section className="hero">
        <div>
          <h1>{content.title}</h1>
          <p>{content.intro}</p>
          <WidthFilter />
        </div>
        <img fetchPriority="high" src="/images/room.jpg" alt={content.roomAlt} />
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
    <section className="shop-page empty-list">
      <PageMeta title={content.missing} description={content.missingHint} />
      <h1>{content.missing}</h1>
      <p>{content.missingHint}</p>
      <Link className="action" to="/katalog">{content.more}<Icon /></Link>
      <Link className="clear" to="/">{content.home}</Link>
    </section>
  )
}
