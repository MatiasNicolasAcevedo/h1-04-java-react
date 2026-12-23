import { useContext } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import Login from '../Components/Login/Login'
import DoctorContext from '../context/DoctorContext'
import { getPatientById } from '../services/patientServices'
import { server } from '../test/msw/server'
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

  it('does not leave the private page in the history, so Back works', async () => {
    const BackButton = () => {
      const navigate = useNavigate()
      return <button onClick={() => navigate(-1)}>Atrás</button>
    }
    const user = userEvent.setup()
    renderWithProviders(
      <Routes>
        <Route path='/' element={<BackButton />} />
        <Route path='/download' element={<Link to='/patient'>Mi página</Link>} />
        <Route path='/patient' element={<PrivateRoute role='PATIENT'>Paciente</PrivateRoute>} />
      </Routes>,
      { route: '/download' }
    )

    await user.click(screen.getByRole('link', { name: 'Mi página' }))
    await user.click(await screen.findByRole('button', { name: 'Atrás' }))

    expect(await screen.findByRole('link', { name: 'Mi página' })).toBeInTheDocument()
  })

  describe('when the API rejects a request while the page is open', () => {
    // Any screen that asks for data; the token stops being valid after the page loads
    const renderPage = (token, extra = null) =>
      renderWithProviders(
        <Routes>
          <Route path='/' element={<h1>Inicio</h1>} />
          <Route path='/login' element={<Login />} />
          <Route
            path='/doctorPatient'
            element={
              <PrivateRoute role='DOCTOR'>
                <button onClick={() => getPatientById(token, 1).catch(() => {})}>Ver paciente</button>
                {extra}
              </PrivateRoute>
            }
          />
        </Routes>,
        { route: '/doctorPatient' }
      )

    const rejectPatient = (status) => {
      let answered
      const done = new Promise((resolve) => { answered = resolve })
      server.use(
        http.get('*/v1/api/patients/getPatientById/1', () => {
          answered()
          return new HttpResponse(null, { status })
        })
      )
      return done
    }

    it('closes the session and explains it in the login when the token expired', async () => {
      saveSession('DOCTOR')
      rejectPatient(401)
      renderPage('test-token')

      await userEvent.click(await screen.findByRole('button', { name: 'Ver paciente' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('Tu sesión venció')
      expect(localStorage.getItem('authData')).toBeNull()
    })

    it('forgets the expired session after a new login', async () => {
      const LogoutButton = () => {
        const { logout } = useContext(DoctorContext)
        return <button onClick={logout}>Salir</button>
      }
      const user = userEvent.setup()
      saveSession('DOCTOR')
      rejectPatient(401)
      renderPage('test-token', <LogoutButton />)

      await user.click(await screen.findByRole('button', { name: 'Ver paciente' }))
      await screen.findByRole('alert')
      await user.type(screen.getByLabelText('Email'), 'doctor@example.com')
      await user.type(screen.getByLabelText('Contraseña'), 'any-password')
      await user.click(screen.getByRole('button', { name: 'Continuar' }))
      await user.click(await screen.findByRole('button', { name: 'Salir' }))

      expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
    })

    it.each([
      ['the role has no permission', 403, 'test-token'],
      ['the answer is for a previous session', 401, 'old-token'],
    ])('keeps the session when %s', async (_case, status, token) => {
      saveSession('DOCTOR')
      const answered = rejectPatient(status)
      renderPage(token)

      await userEvent.click(await screen.findByRole('button', { name: 'Ver paciente' }))
      await answered
      await new Promise((resolve) => setTimeout(resolve, 50))

      expect(screen.getByRole('button', { name: 'Ver paciente' })).toBeInTheDocument()
      expect(localStorage.getItem('authData')).not.toBeNull()
    })
  })
})
