import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { server } from '../../test/msw/server'
import { renderWithProviders } from '../../test/renderWithProviders'
import Login from './Login'

const renderLogin = () =>
  renderWithProviders(
    <Routes>
      <Route path='/login' element={<Login />} />
      <Route path='/doctorPatient' element={<h1>Pacientes del doctor</h1>} />
    </Routes>,
    { route: '/login' }
  )

const submitCredentials = async (email, password) => {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Contraseña'), password)
  await user.click(screen.getByRole('button', { name: 'Continuar' }))
}

describe('Login', () => {
  it('redirects a doctor to /doctorPatient after login', async () => {
    // Same answer as the default handler, but keeps what the form sent
    let sentCredentials
    server.use(
      http.post('*/v1/api/auth/login', async ({ request }) => {
        sentCredentials = await request.json()
        return HttpResponse.json({
          message: 'Welcome to Justina.io',
          data: { token: 'test-token', role: 'DOCTOR', id: 1 },
        })
      })
    )
    renderLogin()

    await submitCredentials('doctor@example.com', 'any-password')

    expect(await screen.findByRole('heading', { name: 'Pacientes del doctor' })).toBeInTheDocument()
    expect(sentCredentials).toEqual({ email: 'doctor@example.com', password: 'any-password' })
  })

  it('shows an error and stays on the page when the credentials are invalid', async () => {
    server.use(
      http.post('*/v1/api/auth/login', () =>
        HttpResponse.json({ message: 'Error al iniciar sesión: Bad credentials' }, { status: 401 })
      )
    )
    renderLogin()

    await submitCredentials('doctor@example.com', 'wrong-password')

    // Current text, pending a readable one (docs/BACKLOG.md)
    expect(await screen.findByRole('alert')).toHaveTextContent('ErrorMessage')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeEnabled()
    expect(screen.queryByRole('heading', { name: 'Pacientes del doctor' })).not.toBeInTheDocument()
    expect(localStorage.getItem('authData')).toBeNull()
  })
})
