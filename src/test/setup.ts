import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// RTL only auto-cleans when Vitest globals are on; we keep globals off
// and import test functions explicitly, so clean up here.
afterEach(() => {
  cleanup()
})
