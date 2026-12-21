import { useRevalidator } from 'react-router-dom'

export default function LoadError() {
  const { revalidate, state } = useRevalidator()
  return (
    <main className="shop-page">
      <h1>Nie udało się pobrać danych sklepu</h1>
      <button className="action" disabled={state !== 'idle'} onClick={() => revalidate()}>
        Spróbuj ponownie
      </button>
    </main>
  )
}
