import { useState } from 'react'
import { content } from './content'

export default function WidthFilter({ onApply }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const value = draft.trim().replace(',', '.')
    if (!value) {
      onApply(null)
      return
    }

    const width = Number(value)
    if (!/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(width) || width <= 0) {
      setError(true)
      event.currentTarget.elements.width.focus()
      return
    }
    onApply(width)
  }

  function handleReset(event) {
    event.preventDefault()
    setDraft('')
    setError(false)
    onApply(null)
  }

  return (
    <form id="width-filter" onSubmit={handleSubmit} onReset={handleReset}>
      <label htmlFor="width">{content.label}</label>
      <div className="controls">
        <input
          id="width"
          name="width"
          inputMode="decimal"
          placeholder={content.placeholder}
          value={draft}
          aria-invalid={error}
          aria-describedby={error ? 'width-error' : undefined}
          onChange={event => {
            setDraft(event.target.value)
            setError(false)
          }}
        />
        <button type="submit">{content.submit} <span aria-hidden="true">→</span></button>
      </div>
      {error && <p id="width-error" role="alert">{content.error}</p>}
    </form>
  )
}
