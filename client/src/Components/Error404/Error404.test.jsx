import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/renderWithProviders'
import Error404 from './Error404'

describe('Error404', () => {
  it.each([
    ['PATIENT', 'Ir a mi inicio', '/patient'],
    ['DOCTOR', 'Ir a mi inicio', '/doctorPatient'],
    ['ADMIN', 'Ir a mi inicio', '/admin'],
    [null, 'Ir a la página principal', '/'],
  ])('says it was not found and offers the way back (role %s)', (role, name, href) => {
    if (role) localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role, id: 1 }))

    renderWithProviders(<Error404 />)

    expect(screen.getByRole('heading', { name: 'No encontramos esta página' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
  })
})
