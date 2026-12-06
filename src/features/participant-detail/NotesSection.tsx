import { useId, useState, type FormEvent } from 'react'
import { formatDateTime } from '../../domain/format'
import type { Note } from '../../domain/types'

export const MAX_NOTE_LENGTH = 500

type NotesSectionProps = {
  notes: Note[]
  saving: boolean
  error: string | null
  /** Resolves true if the note was saved, so the form knows to clear. */
  onAddNote: (text: string) => Promise<boolean>
}

export function NotesSection({ notes, saving, error, onAddNote }: NotesSectionProps) {
  const [text, setText] = useState('')
  const counterId = useId()
  const isEmpty = text.trim() === ''
  // ISO timestamps sort correctly as strings.
  const newestFirst = [...notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (isEmpty || saving) return
    // On failure the text stays, so the user can just retry.
    if (await onAddNote(text)) setText('')
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-2">
        <label htmlFor="note-text" className="block text-sm font-medium text-slate-700">
          Add a note
        </label>
        <textarea
          id="note-text"
          rows={3}
          maxLength={MAX_NOTE_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby={counterId}
          className="block w-full rounded-md border border-slate-500 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
        />
        <div className="flex items-center justify-between gap-2">
          <p id={counterId} className="text-xs text-slate-600">
            {text.length}/{MAX_NOTE_LENGTH} characters
          </p>
          <button
            type="submit"
            disabled={isEmpty || saving}
            className="rounded-md bg-slate-900 min-h-11 px-3 py-1.5 md:min-h-0 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {saving ? 'Saving…' : 'Add note'}
          </button>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
      </form>

      {newestFirst.length === 0 ? (
        <p className="text-sm text-slate-600">No notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {newestFirst.map((note) => (
            <li key={note.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
              <p className="wrap-break-word whitespace-pre-line">{note.text}</p>
              <p className="mt-1 text-xs text-slate-500">
                <time dateTime={note.createdAt}>{formatDateTime(note.createdAt)}</time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
