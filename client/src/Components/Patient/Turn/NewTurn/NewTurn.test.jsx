import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../../test/msw/server'
import { fixToday } from '../../../../test/fixedToday'
import { renderWithProviders } from '../../../../test/renderWithProviders'
import NewTurn from './NewTurn'

const doctor = {
  doctorId: 3,
  specialties: ['CARDIOLOGY'],
  workdays: ['MONDAY', 'FRIDAY'],
  schedule: ['NINE_AM', 'TEN_AM', 'ELEVEN_AM'],
  appointments: [],
  user: { firstName: 'Martín', lastName: 'Álvarez' },
}
const other = { ...doctor, doctorId: 4, user: { firstName: 'Laura', lastName: 'Fernández' } }
const monday = 'Lunes 28 de diciembre'
const appointment = (appointmentHour, status = 'SCHEDULED') => ({ appointmentDate: '2026-12-28', appointmentHour, status })

const apiAnswers = ({ doctorAppointments = [], patientAppointments = [] } = {}) =>
  server.use(
    http.get('*/v1/api/doctors/getAllDoctors', () => HttpResponse.json({ doctors: [doctor, other] })),
    http.get('*/v1/api/doctors/getDoctorById/3', () =>
      HttpResponse.json({ doctor: { ...doctor, appointments: doctorAppointments } })
    ),
    http.get('*/v1/api/doctors/getDoctorById/4', () => HttpResponse.json({ doctor: other })),
    http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(patientAppointments))
  )

const chooseUntilType = async (user) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'PATIENT', id: 1 }))
  renderWithProviders(<NewTurn />)
  await user.selectOptions(await screen.findByLabelText('Especialidad'), 'Cardiología')
  await user.selectOptions(screen.getByLabelText('Profesional'), 'Martín Álvarez')
  await user.selectOptions(screen.getByLabelText('Tipo de turno'), 'Seguimiento')
}
const chooseUntilDay = async (user) => {
  await chooseUntilType(user)
  await user.click(await screen.findByRole('button', { name: monday }))
}

describe('NewTurn', () => {
  fixToday()

  it('offers the hours nobody takes, and those of cancelled appointments', async () => {
    apiAnswers({
      doctorAppointments: [appointment('NINE_AM'), appointment('TEN_AM', 'CANCELLED')],
      patientAppointments: [appointment('TEN_AM', 'CANCELLED')],
    })

    await chooseUntilDay(userEvent.setup())

    expect(await screen.findByText('10:00 AM')).toBeInTheDocument()
    expect(screen.getByText('11:00 AM')).toBeInTheDocument()
    expect(screen.queryByText('9:00 AM')).not.toBeInTheDocument()
  })

  it('does not offer an hour the patient already has with another doctor', async () => {
    apiAnswers({ patientAppointments: [appointment('NINE_AM')] })

    await chooseUntilDay(userEvent.setup())

    expect(await screen.findByText('10:00 AM')).toBeInTheDocument()
    expect(screen.queryByText('9:00 AM')).not.toBeInTheDocument()
  })

  it('ignores the hours of the previous professional when they arrive late', async () => {
    const user = userEvent.setup()
    let answerFirst
    const first = new Promise((resolve) => { answerFirst = resolve })
    apiAnswers({ doctorAppointments: [appointment('NINE_AM')] })
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', async () => {
        await first
        return HttpResponse.json([])
      }, { once: true })
    )
    await chooseUntilType(user)
    await user.selectOptions(screen.getByLabelText('Profesional'), 'Laura Fernández')
    await user.click(await screen.findByRole('button', { name: monday }))

    answerFirst()
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(screen.getByText('9:00 AM')).toBeInTheDocument()
  })

  it('offers only the days with free hours, from today on', async () => {
    apiAnswers({ doctorAppointments: doctor.schedule.map((hour) => appointment(hour)) })

    await chooseUntilType(userEvent.setup())

    expect(await screen.findByRole('button', { name: 'Viernes 25 de diciembre' })).toBeEnabled()
    for (const day of [monday, 'Lunes 21 de diciembre', 'Martes 29 de diciembre']) {
      expect(screen.getByRole('button', { name: day })).toBeDisabled()
    }
  })

  it('does not offer the hours of today that already passed', async () => {
    vi.setSystemTime(new Date(2026, 11, 28, 10, 5))
    apiAnswers()

    await chooseUntilDay(userEvent.setup())

    expect(screen.getByText('11:00 AM')).toBeInTheDocument()
    expect(screen.queryByText('10:00 AM')).not.toBeInTheDocument()
  })

  it('asks for the date and the type of the appointment', async () => {
    const user = userEvent.setup()
    let sent
    apiAnswers()
    server.use(
      http.post('*/v1/api/appointments/createAppointment', async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json({ message: 'ok' }, { status: 201 })
      })
    )
    await chooseUntilDay(user)
    await user.click(screen.getByText('9:00 AM'))
    await user.selectOptions(screen.getByLabelText('Tipo de turno'), 'Elegí una opción')
    expect(screen.getByRole('button', { name: 'Confirmar turno' })).toBeDisabled()

    await user.selectOptions(screen.getByLabelText('Tipo de turno'), 'Laboratorio')
    await user.click(screen.getByRole('button', { name: 'Confirmar turno' }))

    expect(await screen.findByText('Te esperamos el lunes 28 de diciembre, 9:00 AM.')).toBeInTheDocument()
    expect(sent).toMatchObject({
      doctorId: 3, patientId: 1, appointmentDate: '2026-12-28', appointmentHour: 'NINE_AM', typeOfAppointment: 'LAB',
    })
  })

  it('books once when Confirmar is clicked twice', async () => {
    const user = userEvent.setup()
    let requests = 0
    apiAnswers()
    server.use(
      http.post('*/v1/api/appointments/createAppointment', async () => {
        requests++
        await new Promise((resolve) => setTimeout(resolve, 30))
        return HttpResponse.json({ message: 'ok' }, { status: 201 })
      })
    )
    await chooseUntilDay(user)
    await user.click(await screen.findByText('9:00 AM'))

    await user.dblClick(screen.getByRole('button', { name: 'Confirmar turno' }))

    expect(await screen.findByText('¡Turno agendado!')).toBeInTheDocument()
    expect(requests).toBe(1)
  })

  it('does not let the patient change the appointment while it is being saved', async () => {
    const user = userEvent.setup()
    let answer
    const pending = new Promise((resolve) => { answer = resolve })
    apiAnswers()
    server.use(
      http.post('*/v1/api/appointments/createAppointment', async () => {
        await pending
        return HttpResponse.json({ message: 'ok' }, { status: 201 })
      })
    )
    await chooseUntilDay(user)
    await user.click(screen.getByText('9:00 AM'))
    await user.click(screen.getByRole('button', { name: 'Confirmar turno' }))

    expect(screen.getByLabelText('Profesional')).toBeDisabled()
    await user.click(screen.getByRole('button', { name: '10:00 AM' }))
    answer()

    expect(await screen.findByText('Te esperamos el lunes 28 de diciembre, 9:00 AM.')).toBeInTheDocument()
  })

  it('warns when the hours cannot be loaded, and lets the patient retry', async () => {
    const user = userEvent.setup()
    apiAnswers()
    server.use(http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.error(), { once: true }))

    await chooseUntilType(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los horarios')

    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    await user.click(await screen.findByRole('button', { name: monday }))

    expect(await screen.findByText('9:00 AM')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('warns and updates the hours when someone else took the chosen one', async () => {
    const user = userEvent.setup()
    apiAnswers()
    await chooseUntilDay(user)
    await user.click(await screen.findByText('9:00 AM'))
    apiAnswers({ doctorAppointments: [appointment('NINE_AM')] })
    server.use(
      http.post('*/v1/api/appointments/createAppointment', () => HttpResponse.json({ message: 'Busy' }, { status: 409 }))
    )

    await user.click(screen.getByRole('button', { name: 'Confirmar turno' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya no está libre')
    expect(screen.queryByRole('button', { name: 'Confirmar turno' })).not.toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: monday }))
    expect(screen.getByText('10:00 AM')).toBeInTheDocument()
    expect(screen.queryByText('9:00 AM')).not.toBeInTheDocument()
  })

  it('warns and keeps the choice when the appointment cannot be saved', async () => {
    const user = userEvent.setup()
    apiAnswers()
    await chooseUntilDay(user)
    await user.click(await screen.findByText('9:00 AM'))
    server.use(http.post('*/v1/api/appointments/createAppointment', () => new HttpResponse(null, { status: 500 })))

    await user.click(screen.getByRole('button', { name: 'Confirmar turno' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos agendar el turno')
    expect(screen.getByRole('button', { name: 'Confirmar turno' })).toBeInTheDocument()
  })
})
