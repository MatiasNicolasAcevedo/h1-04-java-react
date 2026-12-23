import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FooterLanding from './FooterLanding'

describe('footer of the landing', () => {
  it('does not ask for an email that nobody would receive', () => {
    render(<FooterLanding />)

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText(/Próximamente vas a poder recibir novedades por correo/)).toBeInTheDocument()
  })
})
