import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { server } from '../../test/msw/server'
import { renderWithProviders } from '../../test/renderWithProviders'
import DoctorConfiguration from '../Doctor/DoctorConfiguration/DoctorConfiguration'
import ProfileConfiguration from '../Patient/ProfileConfiguration/ProfileConfiguration'

const user = {
  firstName: 'Ana',
  lastName: 'Gómez',
  email: 'ana@example.com',
  phone: null,
  document: { documentNumber: '30111222' },
  address: { street: 'Belgrano', number: '123', district: null, city: 'Rosario', province: 'Santa Fe' },
}

const renderSettings = (role) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role, id: 7 }))
  renderWithProviders(
    <Routes>
      <Route path='/' element={<h1>Inicio</h1>} />
      <Route path='/settings' element={role === 'DOCTOR' ? <DoctorConfiguration /> : <ProfileConfiguration />} />
    </Routes>,
    { route: '/settings' }
  )
}

const answer = (respond) =>
  server.use(
    http.get('*/v1/api/doctors/getDoctorById/7', () => respond('doctor')),
    http.get('*/v1/api/patients/getPatientById/7', () => respond('patient'))
  )

describe.each(['DOCTOR', 'PATIENT'])('settings of a %s', (role) => {
  it('shows their data, and says what is missing', async () => {
    answer((key) => HttpResponse.json({ [key]: { user } }))

    renderSettings(role)

    expect(await screen.findByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
    expect(screen.getByText('30111222')).toBeInTheDocument()
    expect(screen.getByText('Belgrano 123')).toBeInTheDocument()
    expect(screen.getByText('Teléfono').nextSibling).toHaveTextContent('Sin cargar')
    expect(screen.queryByText('Próximamente')).not.toBeInTheDocument()
  })

  it('explains that the data could not be loaded, and still lets them log out', async () => {
    answer(() => new HttpResponse(null, { status: 500 }))
    renderSettings(role)
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus datos')

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    expect(localStorage.getItem('authData')).toBeNull()
  })
})
