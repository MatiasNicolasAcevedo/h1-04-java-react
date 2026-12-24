import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../test/msw/server'
import { fixToday } from '../../test/fixedToday'
import { renderWithProviders } from '../../test/renderWithProviders'
import Appointments from './Appointments'

const appointment = (appointmentId, rest) => ({
  appointmentId, doctorId: 1, fullnameDoctor: 'Martín Álvarez', patientId: 1, fullnamePatient: 'Juan Perez',
  appointmentDate: '2026-12-23', appointmentHour: 'NINE_AM', typeOfAppointment: 'LAB', status: 'SCHEDULED', ...rest,
})

const appointments = [
  appointment(1, { appointmentHour: 'TWO_PM', appointmentDescription: 'Control de sangre' }),
  appointment(2, { doctorId: 2, fullnameDoctor: 'Carlos Domínguez', fullnamePatient: 'María López', status: 'ATTENDED' }),
  appointment(3, { fullnamePatient: 'Pedro Cancelado', status: 'CANCELLED' }),
  appointment(4, { doctorId: 2, fullnameDoctor: 'Carlos Domínguez', fullnamePatient: 'Ana Ruiz', appointmentDate: '2026-12-28' }),
]

const answer = (respond) => server.use(http.get('*/v1/api/appointments/getAll', respond))

const renderAgenda = () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'ADMIN', id: 1 }))
  renderWithProviders(<Appointments />)
}

describe('agenda of the admin', () => {
  fixToday()

  it('shows the appointments of today from every doctor, by hour and without the cancelled ones', async () => {
    let authorization
    answer(({ request }) => {
      authorization = request.headers.get('Authorization')
      return HttpResponse.json(appointments)
    })

    renderAgenda()

    const items = (await screen.findAllByRole('article')).map((item) => item.textContent)
    expect(items).toEqual([
      expect.stringMatching(/9:00 AM.*María López.*Atendido.*Carlos Domínguez.*Laboratorio/),
      expect.stringMatching(/2:00 PM.*Juan Perez.*Pendiente.*Martín Álvarez.*Laboratorio.*Control de sangre/),
    ])
    expect(authorization).toBe('Bearer test-token')
  })

  it('shows only the ones of the chosen doctor, on any day', async () => {
    const user = userEvent.setup()
    answer(() => HttpResponse.json(appointments))
    renderAgenda()

    await user.selectOptions(await screen.findByLabelText('Médico'), 'Carlos Domínguez')
    expect(screen.getByText('María López')).toBeInTheDocument()
    expect(screen.queryByText('Juan Perez')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    await user.click(screen.getByRole('button', { name: 'Lun 28 de diciembre: 1 turno' }))
    expect(screen.getByText('Ana Ruiz')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Médico'), 'Martín Álvarez')
    expect(screen.getByText('No hay turnos este día.')).toBeInTheDocument()
  })

  it('has its titles in order, without skipping a level', async () => {
    answer(() => HttpResponse.json([appointments[0]]))

    renderAgenda()

    expect(await screen.findByRole('heading', { level: 2 })).toHaveTextContent('Hoy, miércoles 23 de diciembre')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Turnos')
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Juan Perez')
  })

  it('says so when there are none', async () => {
    answer(() => HttpResponse.json([]))

    renderAgenda()

    expect(await screen.findByText('No hay turnos este día.')).toBeInTheDocument()
  })

  it('does not say there are none when they could not be loaded', async () => {
    answer(() => new HttpResponse(null, { status: 500 }))

    renderAgenda()

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los turnos')
    expect(screen.queryByText('No hay turnos este día.')).not.toBeInTheDocument()
  })
})
