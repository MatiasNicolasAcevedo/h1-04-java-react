import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../test/msw/server'
import { fixToday } from '../../../test/fixedToday'
import { renderWithProviders } from '../../../test/renderWithProviders'
import HomePatient from './HomePaciente'

const appointment = (appointmentDate, status = 'SCHEDULED') => ({
  appointmentId: appointmentDate, patientId: 1, fullnameDoctor: 'Martín Álvarez',
  appointmentDate, appointmentHour: 'NINE_AM', typeOfAppointment: 'FOLLOW_UP', status,
})
const appointmentsUrl = '*/v1/api/appointments/getByPatientId/1'
const answers = (appointments) => server.use(http.get(appointmentsUrl, () => HttpResponse.json(appointments)))

const renderHome = () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'PATIENT', id: 1 }))
  renderWithProviders(<HomePatient />)
}

describe('home of the patient', () => {
  fixToday()

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    server.use(
      http.get('*/v1/api/patients/getPatientById/1', () =>
        HttpResponse.json({ patient: { user: { firstName: 'Juan', lastName: 'Perez' } } })
      )
    )
  })
  afterEach(() => vi.restoreAllMocks())

  it('greets by name and shows the next appointment, not a past or cancelled one', async () => {
    answers([
      appointment('2027-01-04'), appointment('2026-12-28'), appointment('2026-12-24', 'CANCELLED'), appointment('2026-12-21'),
    ])
    renderHome()

    expect(await screen.findByRole('heading', { name: '¡Hola Juan Perez!' })).toBeInTheDocument()
    const next = await screen.findByRole('link', { name: /Lunes 28 de diciembre, 9:00 AM.*Martín Álvarez/ })
    expect(next).toHaveAttribute('href', '/view-turn')
    expect(screen.getAllByText(/Martín Álvarez/)).toHaveLength(1)
  })

  it('keeps the one of today that already started, together with the next one', async () => {
    vi.setSystemTime(new Date(2026, 11, 23, 18))
    answers([appointment('2026-12-28'), appointment('2026-12-23'), appointment('2027-01-04')])
    renderHome()

    const links = await screen.findAllByRole('link', { name: /Martín Álvarez/ })
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringMatching(/^Miércoles 23 de diciembre/), expect.stringMatching(/^Lunes 28 de diciembre/),
    ])
  })

  it('offers to book when there is no next appointment', async () => {
    answers([appointment('2026-12-21', 'ATTENDED')])
    renderHome()

    expect(await screen.findByText('No tenés turnos próximos.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Agendar turno' })).toHaveAttribute('href', '/new-turn')
  })

  it('says when the appointments cannot be loaded, and tries again', async () => {
    answers([appointment('2026-12-28')])
    server.use(http.get(appointmentsUrl, () => HttpResponse.error(), { once: true }))
    renderHome()

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus turnos')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText(/Lunes 28 de diciembre/)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
