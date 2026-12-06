import { useEffect, useId, useRef, useState } from 'react'
import { compareDates } from '../../domain/dates'
import { formatShortDate, formatWindow } from '../../domain/format'
import type { IsoDate, VisitDefinition, VisitWindow } from '../../domain/types'
import { getVisitStatus } from '../../domain/visitWindow'

type CompleteVisitDialogProps = {
  visit: VisitDefinition
  window: VisitWindow
  day0Date: IsoDate
  today: IsoDate
  saving: boolean
  error: string | null
  onSave: (date: IsoDate) => void
  onClose: () => void
  /** Called after the dialog has closed, to put focus back where it came from. */
  restoreFocus: () => void
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function validate(date: string, day0Date: IsoDate, today: IsoDate): string | null {
  if (!ISO_DATE.test(date)) return 'Enter the date of the visit.'
  if (compareDates(date, today) > 0) return "The visit date can't be in the future."
  if (compareDates(date, day0Date) < 0) {
    return `The visit date can't be before Day 0 (${formatShortDate(day0Date)}).`
  }
  return null
}

// Native <dialog> with showModal() gives us, for free and well tested by
// browsers: Escape to close, a backdrop, focus kept inside the dialog, and
// the rest of the page made inert (unclickable, hidden from screen readers).
// A hand-rolled modal or a library would have to re-create all of that.
export function CompleteVisitDialog(props: CompleteVisitDialogProps) {
  const { visit, window, day0Date, today, saving, error, onSave, onClose, restoreFocus } = props
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [date, setDate] = useState<string>(today)
  const titleId = useId()
  const hintId = useId()

  // The dialog is mounted only while open: open it as a modal and focus the
  // date input; when it unmounts, return focus. React removing the element
  // ends the modal, so cleanup deliberately doesn't call close(): close()
  // queues a "close" event that, under StrictMode's dev-only remount, would
  // fire after the remount and shut the dialog straight away.
  // restoreFocus is read once on mount on purpose; it shouldn't re-run this.
  const restoreFocusRef = useRef(restoreFocus)
  useEffect(() => {
    const dialog = dialogRef.current!
    if (!dialog.open) dialog.showModal()
    inputRef.current?.focus()
    const restore = restoreFocusRef.current
    return () => restore()
  }, [])

  const validationError = validate(date, day0Date, today)
  const status = validationError
    ? null
    : getVisitStatus(day0Date, visit, { visitId: visit.id, completedDate: date }, today)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Escape fires "cancel": block it mid-save so the result isn't lost.
      onCancel={(e) => {
        if (saving) e.preventDefault()
      }}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <form
        className="space-y-4 p-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (!validationError && !saving) onSave(date)
        }}
      >
        <h2 id={titleId} className="text-lg font-semibold">
          Mark {visit.name} completed
        </h2>
        <p className="text-sm text-slate-600">
          Window: {formatWindow(window.windowStart, window.windowEnd)}
        </p>

        <div>
          <label htmlFor="visit-date" className="block text-sm font-medium text-slate-700">
            Visit date
          </label>
          <input
            ref={inputRef}
            id="visit-date"
            type="date"
            required
            min={day0Date}
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-describedby={hintId}
            aria-invalid={validationError !== null}
            className="mt-1 block w-full rounded-md border border-slate-500 min-h-11 px-3 py-2 text-sm md:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          />
        </div>

        {/* Live preview of how the visit will be recorded. */}
        <p id={hintId} aria-live="polite" className="text-sm">
          {validationError ? (
            <span className="text-red-800">{validationError}</span>
          ) : status === 'completed_in_window' ? (
            <span className="text-green-800">This date is within the window.</span>
          ) : (
            <span className="text-orange-800">
              This date is outside the window ({formatWindow(window.windowStart, window.windowEnd)}
              ). It will be recorded as a deviation.
            </span>
          )}
        </p>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md border border-slate-500 min-h-11 px-3 py-1.5 md:min-h-0 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || validationError !== null}
            className="rounded-md bg-slate-900 min-h-11 px-3 py-1.5 md:min-h-0 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
