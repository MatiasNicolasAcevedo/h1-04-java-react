import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { DoctorProvider } from '../context/DoctorContext'

// Renders with the same providers as main.jsx, starting at the given route.
// To start with a session, set 'authData' in localStorage before calling it.
export const renderWithProviders = (ui, { route = '/' } = {}) =>
  render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </DoctorProvider>
  )
