import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppProviders } from '../app/providers/AppProviders'
import { AppRouter } from '../app/router/AppRouter'

describe('FleetOps application scaffold', () => {
  it('renders the overview route', () => {
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/overview']}>
          <AppRouter />
        </MemoryRouter>
      </AppProviders>,
    )

    expect(screen.getByRole('heading', { name: 'Operations Overview & Metric Summary' })).toBeInTheDocument()
  })
})
