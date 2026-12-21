import { useRef, useState } from 'react'
import { Link, NavLink, useRouteLoaderData, useLocation, useMatch, useNavigate, useSearchParams } from 'react-router-dom'
import { content } from './content'
import { categories, catalogUrl, slug } from './catalog'
import Icon from './Icon'
import { useShop } from './useShop'

export default function Header() {
  const user = useRouteLoaderData('store')
  const menuButton = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const { cart, favorites } = useShop()
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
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
    <header onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButton.current.focus()
      }
    }}>
      <div className="demo account-bar">
        {content.demo}
        <Link to={user.email ? '/konto' : '/logowanie'} onClick={() => setMenuOpen(false)}>
          {user.email ? 'Moje konto' : 'Zaloguj się'}
        </Link>
      </div>
      <div className="masthead">
        <Link to="/" onClick={() => setMenuOpen(false)}><strong>{content.brand}</strong></Link>
        <form role="search" onSubmit={handleSearch}>
          <input key={location.key} name="q" type="search" maxLength={120} aria-label={content.search}
            placeholder={content.search} defaultValue={params.get('q') || ''} />
          <button type="submit"><Icon name="search" />{content.find}</button>
        </form>
        <div className="shop-links">
          <Link to="/katalog" onClick={() => setMenuOpen(false)}>{content.collection}<Icon /></Link>
          <NavLink to="/ulubione" aria-label={content.favorites + ' · ' + favorites.length}
            title={content.favorites} onClick={() => setMenuOpen(false)}>
            <Icon name="heart" />{favorites.length}
          </NavLink>
          <NavLink to="/koszyk" aria-label={content.cart + ' · ' + count}
            title={content.cart} onClick={() => setMenuOpen(false)}>
            <Icon name="bag" />{count}
          </NavLink>
        </div>
      </div>
      <button ref={menuButton} className="menu-toggle" aria-expanded={menuOpen} aria-controls="categories"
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
