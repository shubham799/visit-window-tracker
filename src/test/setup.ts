import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// RTL only auto-cleans when Vitest globals are on; we keep globals off
// and import test functions explicitly, so clean up here.
afterEach(() => {
  cleanup()
})

// jsdom doesn't implement <dialog>'s showModal() or close() yet. This
// minimal stand-in only toggles the `open` attribute and fires "close",
// which is enough to test our components. It does NOT make the rest of
// the page inert, trap focus, or handle Escape; real browsers do that.
if (typeof HTMLDialogElement.prototype.showModal !== 'function') {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
