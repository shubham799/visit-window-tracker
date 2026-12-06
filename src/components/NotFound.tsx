import { Link } from 'react-router'

export function NotFound() {
  return (
    <div>
      <title>Page not found – Visit Window Tracker</title>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-2 inline-block text-blue-700 underline">
        Back to dashboard
      </Link>
    </div>
  )
}
