import { useEffect, useState } from 'react'
import { useRevalidator } from 'react-router-dom'
import { content } from './content'

export function StoreLoading() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="shop-page empty-list">
      <div role="status">
        <h1>{content.loading}</h1>
        {slow && <p>{content.slowLoading}</p>}
      </div>
    </main>
  )
}

export default function LoadError() {
  const { revalidate, state } = useRevalidator()
  if (state !== 'idle') return <StoreLoading />
  return (
    <main className="shop-page">
      <h1><span role="alert">{content.loadFailed}</span></h1>
      <button className="action" onClick={() => revalidate()}>
        {content.retry}
      </button>
    </main>
  )
}
