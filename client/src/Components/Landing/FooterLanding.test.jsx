import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FooterLanding from './FooterLanding'

describe('footer of the landing', () => {
  it('does not ask for an email that nobody would receive', () => {
    render(<FooterLanding />)

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByText(/newsletter/i)).not.toBeInTheDocument()
  })

  it('credits the eight members of the team', () => {
    render(<FooterLanding />)

    expect(screen.getAllByRole('link', { name: /LinkedIn/ })).toHaveLength(8)
  })
})
