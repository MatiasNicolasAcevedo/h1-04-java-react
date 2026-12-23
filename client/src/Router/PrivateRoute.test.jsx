import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../test/renderWithProviders'
import PrivateRoute from './PrivateRoute'

const renderDoctorRoute = () =>
  renderWithProviders(
    <Routes>
      <Route path='/' element={<h1>Inicio</h1>} />
      <Route
        path='/doctorPatient'
        element={
          <PrivateRoute role='DOCTOR'>
            <h1>Pacientes del doctor</h1>
          </PrivateRoute>
        }
      />
    </Routes>,
    { route: '/doctorPatient' }
  )

const saveSession = (role) =>
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role, id: 1 }))

describe('PrivateRoute', () => {
  it('redirects to / when there is no session', async () => {
    renderDoctorRoute()

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('redirects to / when the saved session is not valid JSON', async () => {
    localStorage.setItem('authData', '{broken')

    renderDoctorRoute()

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('redirects to / when the session has another role', async () => {
    saveSession('PATIENT')

    renderDoctorRoute()

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pacientes del doctor' })).not.toBeInTheDocument()
  })

  it('shows the page when the saved session has the right role', async () => {
    saveSession('DOCTOR')

    renderDoctorRoute()

    expect(await screen.findByRole('heading', { name: 'Pacientes del doctor' })).toBeInTheDocument()
  })
})
