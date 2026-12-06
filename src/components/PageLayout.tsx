import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'

export function PageLayout({ children }: { children: ReactNode }) {
  // On a client-side page change, move focus to <main> so screen-reader
  // users hear the new page. Keyed on the pathname only: filter changes
  // (query string) keep focus where it is, and the first load doesn't
  // move focus at all.
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const previousPathname = useRef(pathname)
  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    mainRef.current?.focus()
  }, [pathname])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* First focusable element: lets keyboard users jump past the header. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow"
      >
        Skip to main content
      </a>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <Link to="/" className="font-semibold">
            Visit Window Tracker
          </Link>
        </div>
      </header>
      {/* tabIndex -1 lets the skip link move focus here, not just scroll. */}
      <main
        ref={mainRef}
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 py-6 focus:outline-none"
      >
        {children}
      </main>
    </div>
  )
}
