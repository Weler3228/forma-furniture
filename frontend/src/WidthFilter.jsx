import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { catalogUrl, parseWidth } from './catalog'
import { content } from './content'
import Icon from './Icon'

export default function WidthFilter({ category }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const initial = params.get('max') || ''
  const [error, setError] = useState(Number.isNaN(parseWidth(initial)))

  function handleSubmit(event) {
    event.preventDefault()
    const input = event.currentTarget.elements.width
    const width = parseWidth(input.value)
    if (Number.isNaN(width)) {
      setError(true)
      input.focus()
      return
    }
    navigate(catalogUrl(params, { max: input.value.trim().replace(',', '.'), kategoria: category }))
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="width">{content.label}</label>
      <div className="controls">
        <input id="width" name="width" inputMode="decimal" defaultValue={initial.replace('.', ',')}
          placeholder={content.placeholder} aria-invalid={error}
          aria-describedby={error ? 'width-error' : undefined} onChange={() => setError(false)} />
        <button type="submit">{content.submit}<Icon /></button>
      </div>
      {error && <p id="width-error" role="alert">{content.error}</p>}
    </form>
  )
}
