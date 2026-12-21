import { StrictMode } from 'react'
import { preload } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { Account, Access, Admin, AccountGate } from './Account'
import { loadStore, catalogLoader } from './catalog'
import { productLoader } from './api'
import LoadError, { StoreLoading } from './LoadError'
import App, { Home, NotFound } from './App'
import Catalog from './CatalogPage'
import ProductPage from './ProductPage'
import ShopProvider from './ShopContext'
import { CartPage, FavoritesPage } from './ShopPages'
import { Checkout, Confirmation } from './Checkout'

if (location.pathname === '/') {
  preload('/images/room.jpg', { as: 'image', fetchPriority: 'high' })
}

const router = createBrowserRouter([{
  path: '/',
  id: 'store',
  loader: loadStore,
  hydrateFallbackElement: <StoreLoading />,
  errorElement: <LoadError />,
  element: <ShopProvider><App /></ShopProvider>,
  children: [
    { index: true, element: <Home /> },
    { path: 'katalog', loader: catalogLoader, element: <Catalog /> },
    { path: 'kategoria/:slug', loader: catalogLoader, element: <Catalog /> },
    { path: 'produkt/:slug', loader: productLoader, element: <ProductPage /> },
    { path: 'koszyk', element: <CartPage /> },
    { path: 'ulubione', element: <FavoritesPage /> },
    { path: 'checkout', element: <Checkout /> },
    { path: 'zamowienie/potwierdzenie', element: <Confirmation /> },
    { path: 'logowanie', element: <Access /> },
    { path: 'rejestracja', element: <Access register /> },
    { path: 'konto', element: <AccountGate><Account /></AccountGate> },
    { path: 'admin', element: <AccountGate admin><Admin /></AccountGate> },
    { path: '*', element: <NotFound /> },
  ],
}])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
