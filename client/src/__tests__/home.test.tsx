import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from '@/Home'

vi.mock('@/lib/api', () => ({
  api: vi.fn(async () => ({ ok: false, status: 401 }))
}))

describe('Home (guest)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows welcome and Sign in when unauthenticated', async () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )

    // Welcome title
    expect(await screen.findByText(/Welcome to LinkNet/i)).toBeInTheDocument()
    // CTA button
    expect(await screen.findAllByRole('link', { name: /Sign in/i })).toHaveLength(1)
  })
})
