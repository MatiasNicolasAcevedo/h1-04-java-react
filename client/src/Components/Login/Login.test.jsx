import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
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

  it('does not stay in the history after login, so Back works', async () => {
    const BackButton = () => {
      const navigate = useNavigate()
      return <button onClick={() => navigate(-1)}>Atrás</button>
    }
    renderWithProviders(
      <Routes>
        <Route path='/' element={<Link to='/login'>Ingresar</Link>} />
        <Route path='/login' element={<Login />} />
        <Route path='/doctorPatient' element={<BackButton />} />
      </Routes>
    )

    await userEvent.click(screen.getByRole('link', { name: 'Ingresar' }))
    await submitCredentials('doctor@example.com', 'any-password')
    await userEvent.click(await screen.findByRole('button', { name: 'Atrás' }))

    expect(await screen.findByRole('link', { name: 'Ingresar' })).toBeInTheDocument()
  })

  it.each([
    ['the credentials are wrong', 401, 'Error al iniciar sesión: Bad credentials'],
    ['the API rejects the format of the password', 400, 'Validation failed'],
  ])('says the email or the password is wrong when %s', async (_case, status, message) => {
    server.use(http.post('*/v1/api/auth/login', () => HttpResponse.json({ message }, { status })))
    renderLogin()

    await submitCredentials('doctor@example.com', 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('El email o la contraseña no son correctos.')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeEnabled()
    expect(screen.queryByRole('heading', { name: 'Pacientes del doctor' })).not.toBeInTheDocument()
    expect(localStorage.getItem('authData')).toBeNull()
  })

  it.each([
    ['there is no connection', () => HttpResponse.error()],
    ['the server fails', () => new HttpResponse(null, { status: 500 })],
  ])('asks to try again later when %s', async (_case, resolver) => {
    server.use(http.post('*/v1/api/auth/login', resolver))
    renderLogin()

    await submitCredentials('doctor@example.com', 'any-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos iniciar tu sesión')
  })

  it('says the password cannot be recovered from the app, and whom to ask', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole('button', { name: 'Olvidé mi contraseña' }))
    expect(screen.getByRole('dialog', { name: 'Recuperar la contraseña' })).toHaveTextContent('Todavía no se puede')

    await user.click(screen.getByRole('button', { name: 'Aceptar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
