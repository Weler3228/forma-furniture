import { Link, useParams, useSearchParams } from 'react-router-dom'
import { content } from './content'
import { categories, parseWidth, selectProducts, slug } from './catalog'
import { NotFound } from './App'
import ProductList from './ProductList'
import WidthFilter from './WidthFilter'
import PageMeta from './PageMeta'
import Icon from './Icon'

export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const categoryId = useParams().slug || params.get('kategoria')
  const category = categories.find(item => slug(item) === categoryId)
  const query = params.get('q')?.trim() || ''
  const order = params.get('sort') || ''
  const width = parseWidth(params.get('max') || '')
  if (categoryId && !category) return <NotFound />
  const matches = selectProducts(query, category, width, order)

  function changeOrder(event) {
    const next = new URLSearchParams(params)
    if (event.target.value) next.set('sort', event.target.value)
    else next.delete('sort')
    setParams(next, { preventScrollReset: true })
  }

  return (
    <>
      <PageMeta title={category || content.all} description={(category || content.all) + '. ' + content.intro} />
      <div className="catalog-head">
        <h1>{category || content.all}</h1>
        <WidthFilter key={params.toString()} category={categoryId} />
      </div>
      <div className="summary">
        <p role="status" aria-atomic="true">
          {query && <span>{content.resultsFor} „{query}” · </span>}
          {width > 0 && <span>{content.limit} {String(width).replace('.', ',')} cm · </span>}
          <span className="count">{content.results} {matches.length}</span>
        </p>
        {(category || params.size > 0) && (
          <Link className="clear" to="/katalog"><Icon name="close" />{content.clear}</Link>
        )}
        <label className="sort">
          {content.sort}
          <select value={order} onChange={changeOrder}>
            <option value="">{content.defaultOrder}</option>
            <option value="asc">{content.ascending}</option>
            <option value="desc">{content.descending}</option>
          </select>
        </label>
      </div>
      <ProductList products={matches} />
    </>
  )
}
