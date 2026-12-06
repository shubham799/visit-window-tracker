import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createNotFoundError } from './api/errors'
import { getParticipant, getParticipants, getStudies } from './api/mockApi'
import seed from './data/seed.json'
import type { Participant, Study } from './domain/types'
import { renderRoute } from './test/renderRoute'

// Replace the API module: tests control what it returns, with no delay.
vi.mock('./api/mockApi', () => ({
  getParticipants: vi.fn(),
  getParticipant: vi.fn(),
  getStudies: vi.fn(),
}))

const studies = seed.studies as Study[]
const participants = seed.participants as Participant[]

beforeEach(() => {
  vi.mocked(getStudies).mockResolvedValue(structuredClone(studies))
  vi.mocked(getParticipants).mockResolvedValue(structuredClone(participants))
  vi.mocked(getParticipant).mockImplementation(async (id) => {
    const participant = participants.find((p) => p.id === id)
    if (!participant) throw createNotFoundError(`Participant ${id} not found.`)
    return structuredClone(participant)
  })
})

describe('Navigating between pages', () => {
  it('opens a participant from the dashboard, and Back keeps the filters', async () => {
    const user = userEvent.setup()
    const router = renderRoute('/')
    await screen.findByRole('table')

    await user.selectOptions(screen.getByLabelText('Status'), 'overdue')
    const firstLink = within(screen.getByRole('table')).getAllByRole('link')[0]
    const name = firstLink.textContent!
    await user.click(firstLink)

    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /back to participants/i }))

    await screen.findByRole('table')
    expect(router.state.location.search).toBe('?status=overdue')
    expect(screen.getByLabelText('Status')).toHaveValue('overdue')
    expect(within(screen.getByRole('table')).getByRole('link', { name })).toBeInTheDocument()
  })

  it('moves focus to the main content on a page change, but not on load or filter change', async () => {
    const user = userEvent.setup()
    renderRoute('/')
    await screen.findByRole('table')
    expect(document.body).toHaveFocus()

    const status = screen.getByLabelText('Status')
    await user.selectOptions(status, 'overdue')
    expect(status).toHaveFocus()

    await user.click(within(screen.getByRole('table')).getAllByRole('link')[0])
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('goes back to the unfiltered dashboard when a participant was opened directly', async () => {
    renderRoute('/participants/P-0001')

    await screen.findByRole('heading', { level: 1, name: 'Amara Okafor' })
    expect(screen.getByRole('link', { name: /back to participants/i })).toHaveAttribute('href', '/')
  })
})
