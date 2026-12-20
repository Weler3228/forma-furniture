import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App, { Home, NotFound } from './App'
import Catalog from './CatalogPage'
import ProductPage from './ProductPage'
import ShopProvider from './ShopContext'
import { CartPage, FavoritesPage } from './ShopPages'
import { Checkout, Confirmation } from './Checkout'

const router = createBrowserRouter([{
  path: '/',
  element: <ShopProvider><App /></ShopProvider>,
  children: [
    { index: true, element: <Home /> },
    { path: 'katalog', element: <Catalog /> },
    { path: 'kategoria/:slug', element: <Catalog /> },
    { path: 'produkt/:slug', element: <ProductPage /> },
    { path: 'koszyk', element: <CartPage /> },
    { path: 'ulubione', element: <FavoritesPage /> },
    { path: 'checkout', element: <Checkout /> },
    { path: 'zamowienie/potwierdzenie', element: <Confirmation /> },
    { path: '*', element: <NotFound /> },
  ],
}])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
