import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getParticipants, getStudies } from '../../api/mockApi'
import seed from '../../data/seed.json'
import type { Participant, Study } from '../../domain/types'
import { renderRoute } from '../../test/renderRoute'

// Replace the API module: tests control what it returns, with no delay.
vi.mock('../../api/mockApi', () => ({
  getParticipants: vi.fn(),
  getStudies: vi.fn(),
}))

const studies = seed.studies as Study[]
const participants = seed.participants as Participant[]
const total = participants.length

beforeEach(() => {
  vi.mocked(getParticipants).mockResolvedValue(structuredClone(participants))
  vi.mocked(getStudies).mockResolvedValue(structuredClone(studies))
})

/** Names in the desktop table (the mobile cards render the same data). */
function tableNames() {
  return within(screen.getByRole('table'))
    .getAllByRole('link')
    .map((link) => link.textContent)
}

async function renderDashboard(path = '/') {
  const router = renderRoute(path)
  await screen.findByRole('table')
  return router
}

describe('DashboardPage', () => {
  it('shows a loading state, then the participants', async () => {
    renderRoute('/')
    expect(screen.getByRole('status')).toHaveTextContent('Loading participants')

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(tableNames()).toHaveLength(total)
    expect(screen.getByText(`${total} of ${total} participants`)).toBeInTheDocument()
  })

  it('filters the list as you type in search', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    await user.type(screen.getByLabelText('Search'), 'amara')

    await waitFor(() => expect(tableNames()).toEqual(['Amara Okafor']))
    expect(screen.getByText(`1 of ${total} participants`)).toBeInTheDocument()
  })

  it('filters by status and puts it in the URL', async () => {
    const user = userEvent.setup()
    const router = await renderDashboard()

    await user.selectOptions(screen.getByLabelText('Status'), 'overdue')

    expect(router.state.location.search).toBe('?status=overdue')
    // Every remaining row is overdue, and the count line agrees.
    const shown = tableNames().length
    expect(shown).toBeGreaterThan(0)
    expect(within(screen.getByRole('table')).getAllByText('Overdue')).toHaveLength(shown)
    expect(screen.getByText(`${shown} of ${total} participants`)).toBeInTheDocument()
    // The matching summary card shows as pressed.
    expect(screen.getByRole('button', { name: /overdue visits/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('shows an empty state when nothing matches, and Clear filters resets', async () => {
    const user = userEvent.setup()
    const router = renderRoute('/?q=nobody-by-this-name')

    expect(await screen.findByText('No participants match these filters')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    // Both the filter bar and the empty state offer Clear filters; use the bar's.
    const filterBar = screen.getByRole('search', { name: 'Filter participants' })
    await user.click(within(filterBar).getByRole('button', { name: 'Clear filters' }))

    expect(router.state.location.search).toBe('')
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(tableNames()).toHaveLength(total)
  })

  it('shows a different message when there is no data at all', async () => {
    vi.mocked(getParticipants).mockResolvedValue([])
    renderRoute('/')

    expect(await screen.findByText('No participants yet')).toBeInTheDocument()
  })

  it('shows an error, and Try again recovers', async () => {
    vi.mocked(getParticipants).mockRejectedValueOnce(new Error('Could not reach the server.'))
    const user = userEvent.setup()
    renderRoute('/')

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
