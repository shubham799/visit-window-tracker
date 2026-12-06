import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './index.css'
import { routes } from './routes'

const router = createBrowserRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* useTransitions={false}: by default React Router applies URL updates in
        a React transition. The search box's value comes from the URL, and a
        controlled input updated in a transition can lag and drop keystrokes.
        Responsiveness while filtering comes from useDeferredValue instead. */}
    <RouterProvider router={router} useTransitions={false} />
  </StrictMode>,
)
