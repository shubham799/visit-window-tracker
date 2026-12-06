import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createNotFoundError } from '../../api/errors'
import { addNote, completeVisit, getParticipant, getStudies } from '../../api/mockApi'
import seed from '../../data/seed.json'
import type { Participant, Study } from '../../domain/types'
import { renderRoute } from '../../test/renderRoute'

// Replace the API module so tests control every response, with no delay.
vi.mock('../../api/mockApi', () => ({
  getParticipant: vi.fn(),
  getStudies: vi.fn(),
  completeVisit: vi.fn(),
  addNote: vi.fn(),
}))

const studies = seed.studies as Study[]
const participants = seed.participants as Participant[]
// P-0001 Amara Okafor, ONC-101: Visit 2 is due (window 3–7 Dec, today is 7 Dec).
const AMARA = participants.find((p) => p.id === 'P-0001')!

/** A promise resolved by hand, to observe the "Saving…" state. */
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => (resolve = res))
  return { promise, resolve }
}

beforeEach(() => {
  vi.mocked(getStudies).mockResolvedValue(structuredClone(studies))
  vi.mocked(getParticipant).mockImplementation(async (id) => {
    const participant = participants.find((p) => p.id === id)
    if (!participant) throw createNotFoundError(`Participant ${id} not found.`)
    return structuredClone(participant)
  })
})

async function renderAmara() {
  renderRoute('/participants/P-0001')
  await screen.findByRole('heading', { level: 1, name: 'Amara Okafor' })
}

function visitItem(name: string) {
  return screen.getByRole('listitem', { name })
}

describe('ParticipantDetailPage', () => {
  it('shows a loading state, then the participant details', async () => {
    renderRoute('/participants/P-0001')
    expect(screen.getByRole('status')).toHaveTextContent('Loading participant')

    expect(await screen.findByRole('heading', { level: 1, name: 'Amara Okafor' })).toBeVisible()
    expect(screen.getByText('P-0001')).toBeInTheDocument()
    for (const section of ['Visits', 'Adverse events', 'Notes']) {
      expect(screen.getByRole('heading', { level: 2, name: section })).toBeInTheDocument()
    }
    // ONC-101 has 5 visits, in order.
    const visits = within(screen.getByRole('region', { name: 'Visits' }))
    expect(visits.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Visit 1',
      'Visit 2',
      'Visit 3',
      'Visit 4',
      'Visit 5',
    ])
  })

  it('shows "Participant not found" for an unknown id', async () => {
    renderRoute('/participants/P-9999')

    expect(await screen.findByText('Participant not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to participants' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows a retryable error for other failures', async () => {
    vi.mocked(getParticipant).mockRejectedValueOnce(new Error('Could not reach the server.'))
    renderRoute('/participants/P-0001')

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Amara Okafor' })).toBeVisible()
  })

  it('completes a visit, updates its status and announces the result', async () => {
    const user = userEvent.setup()
    const save = deferred<Participant>()
    vi.mocked(completeVisit).mockReturnValue(save.promise)
    await renderAmara()

    await user.click(screen.getByRole('button', { name: 'Mark Visit 2 completed' }))
    const dialog = screen.getByRole('dialog', { name: 'Mark Visit 2 completed' })
    expect(within(dialog).getByLabelText('Visit date')).toHaveValue('2026-12-07')
    expect(dialog).toHaveTextContent('This date is within the window.')

    await user.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(within(dialog).getByRole('button', { name: 'Saving…' })).toBeDisabled()
    expect(completeVisit).toHaveBeenCalledWith('P-0001', 'onc-v2', '2026-12-07')

    save.resolve({
      ...structuredClone(AMARA),
      completedVisits: [
        ...AMARA.completedVisits,
        { visitId: 'onc-v2', completedDate: '2026-12-07' },
      ],
    })

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(within(visitItem('Visit 2')).getByText('Completed (in window)')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark Visit 2 completed' })).not.toBeInTheDocument()
    expect(screen.getByText('Visit 2 recorded in window.')).toBeInTheDocument()
  })

  it('previews an out-of-window date and rejects future dates', async () => {
    const user = userEvent.setup()
    await renderAmara()
    await user.click(screen.getByRole('button', { name: 'Mark Visit 2 completed' }))
    const dialog = screen.getByRole('dialog')
    const input = within(dialog).getByLabelText('Visit date')

    await user.clear(input)
    await user.type(input, '2026-12-01')
    expect(dialog).toHaveTextContent(
      'This date is outside the window (3 Dec – 7 Dec). It will be recorded as a deviation.',
    )

    await user.clear(input)
    await user.type(input, '2026-12-08')
    expect(dialog).toHaveTextContent("The visit date can't be in the future.")
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('records an out-of-window visit as a deviation', async () => {
    const user = userEvent.setup()
    vi.mocked(completeVisit).mockImplementation(async (_id, visitId, completedDate) => ({
      ...structuredClone(AMARA),
      completedVisits: [...AMARA.completedVisits, { visitId, completedDate }],
    }))
    await renderAmara()

    await user.click(screen.getByRole('button', { name: 'Mark Visit 2 completed' }))
    const input = within(screen.getByRole('dialog')).getByLabelText('Visit date')
    await user.clear(input)
    await user.type(input, '2026-12-01') // window is 3–7 Dec
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(within(visitItem('Visit 2')).getByText('Completed (out of window)')).toBeInTheDocument()
    expect(screen.getByText('Visit 2 recorded out of window, as a deviation.')).toBeInTheDocument()
  })

  it('keeps the dialog open with the chosen date when saving fails', async () => {
    const user = userEvent.setup()
    vi.mocked(completeVisit).mockRejectedValue(new Error('Could not reach the server.'))
    await renderAmara()

    await user.click(screen.getByRole('button', { name: 'Mark Visit 2 completed' }))
    const dialog = screen.getByRole('dialog')
    const input = within(dialog).getByLabelText('Visit date')
    await user.clear(input)
    await user.type(input, '2026-12-06')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "Couldn't save the visit: Could not reach the server.",
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(input).toHaveValue('2026-12-06')
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeEnabled()
    expect(screen.getByText("Couldn't save the visit. Please try again.")).toBeInTheDocument()
    // Nothing changed on the page.
    expect(within(visitItem('Visit 2')).getByText('Due')).toBeInTheDocument()
  })

  it('adds a note, and does not allow empty notes', async () => {
    const user = userEvent.setup()
    vi.mocked(addNote).mockImplementation(async (_id, text) => ({
      ...structuredClone(AMARA),
      notes: [
        ...AMARA.notes,
        { id: 'new', text: text.trim(), createdAt: '2026-12-07T12:00:00.000Z' },
      ],
    }))
    await renderAmara()
    const textarea = screen.getByLabelText('Add a note')
    const addButton = screen.getByRole('button', { name: 'Add note' })

    expect(addButton).toBeDisabled()
    await user.type(textarea, '   ')
    expect(addButton).toBeDisabled()

    await user.clear(textarea)
    await user.type(textarea, 'Called to confirm the visit.')
    expect(screen.getByText('28/500 characters')).toBeInTheDocument()
    await user.click(addButton)

    expect(await screen.findByText('Called to confirm the visit.')).toBeInTheDocument()
    expect(addNote).toHaveBeenCalledWith('P-0001', 'Called to confirm the visit.')
    expect(textarea).toHaveValue('')
    expect(screen.getByText('Note added.')).toBeInTheDocument()
  })

  it('moves focus into the dialog, and back to the opening button on close', async () => {
    const user = userEvent.setup()
    await renderAmara()
    const openButton = screen.getByRole('button', { name: 'Mark Visit 2 completed' })

    await user.click(openButton)
    expect(screen.getByLabelText('Visit date')).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(openButton).toHaveFocus()
  })
})
