import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App, { Home, NotFound } from './App'
import Catalog from './CatalogPage'
import ProductPage from './ProductPage'

const router = createBrowserRouter([{
  path: '/',
  element: <App />,
  children: [
    { index: true, element: <Home /> },
    { path: 'katalog', element: <Catalog /> },
    { path: 'kategoria/:slug', element: <Catalog /> },
    { path: 'produkt/:slug', element: <ProductPage /> },
    { path: '*', element: <NotFound /> },
  ],
}])

createRoot(document.getElementById('root')).render(
  <StrictMode><RouterProvider router={router} /></StrictMode>,
)
