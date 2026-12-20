import { useState } from 'react'
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from 'react-router-dom'
import { content } from './content'
import { categories, catalogUrl, slug } from './catalog'
import Icon from './Icon'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const filters = new URLSearchParams(params)
  filters.delete('kategoria')
  const category = useMatch('/kategoria/:slug')?.params.slug || params.get('kategoria')
  const catalog = useMatch('/katalog')

  function handleSearch(event) {
    event.preventDefault()
    const q = event.currentTarget.elements.q.value.trim()
    setMenuOpen(false)
    navigate(catalogUrl(params, { q, kategoria: category }))
  }

  return (
    <header>
      <p className="demo">{content.demo}</p>
      <div className="masthead">
        <Link to="/" onClick={() => setMenuOpen(false)}><strong>{content.brand}</strong></Link>
        <form role="search" onSubmit={handleSearch}>
          <input key={location.key} name="q" type="search" aria-label={content.search}
            placeholder={content.search} defaultValue={params.get('q') || ''} />
          <button type="submit"><Icon name="search" />{content.find}</button>
        </form>
        <Link to="/katalog" onClick={() => setMenuOpen(false)}>{content.collection}<Icon /></Link>
      </div>
      <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="categories"
        onClick={() => setMenuOpen(!menuOpen)}>
        {content.categories}<Icon name={menuOpen ? 'close' : 'menu'} />
      </button>
      <nav id="categories" aria-label={content.categories}>
        {['', ...categories].map(item => (
          <Link key={item} to={{ pathname: item ? '/kategoria/' + slug(item) : '/katalog', search: filters.toString() }}
            aria-current={(item ? category === slug(item) : catalog && !category) ? 'page' : undefined}
            onClick={() => setMenuOpen(false)}>
            {item || content.all}
          </Link>
        ))}
      </nav>
    </header>
  )
}
