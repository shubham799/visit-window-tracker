import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from './test/renderRoute'

describe('App', () => {
  it('renders the dashboard at /', () => {
    renderRoute('/')
    expect(screen.getByRole('heading', { name: 'Participants' })).toBeInTheDocument()
  })
})
