import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../../test/msw/server'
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
const appointment = (appointmentHour, isActive = true) => ({ appointmentDay: 'MONDAY', appointmentHour, isActive })

const apiAnswers = ({ doctorAppointments = [], patientAppointments = [] } = {}) =>
  server.use(
    http.get('*/v1/api/doctors/getAllDoctors', () => HttpResponse.json({ doctors: [doctor] })),
    http.get('*/v1/api/doctors/getDoctorById/3', () =>
      HttpResponse.json({ doctor: { ...doctor, appointments: doctorAppointments } })
    ),
    http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(patientAppointments))
  )

const chooseUntilDay = async (user) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'PATIENT', id: 1 }))
  renderWithProviders(<NewTurn />)
  await user.click(await screen.findByText('Cardiología'))
  await user.click(screen.getByText('Martín Álvarez'))
  await user.click(screen.getByText('Seguimiento'))
  await user.click(screen.getByRole('button', { name: 'Lunes' }))
}

describe('NewTurn', () => {
  it('offers the hours nobody takes, and those of cancelled appointments', async () => {
    apiAnswers({
      doctorAppointments: [appointment('NINE_AM'), appointment('TEN_AM', false)],
      patientAppointments: [appointment('TEN_AM', false)],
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

  it('ignores the hours of the previous day when they arrive late', async () => {
    const user = userEvent.setup()
    let answerMonday
    const monday = new Promise((resolve) => { answerMonday = resolve })
    apiAnswers({ doctorAppointments: [{ ...appointment('NINE_AM'), appointmentDay: 'FRIDAY' }] })
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', async () => {
        await monday
        return HttpResponse.json([])
      }, { once: true })
    )
    await chooseUntilDay(user)
    await user.click(screen.getByRole('button', { name: 'Viernes' }))
    await screen.findByText('10:00 AM')

    answerMonday()
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(screen.getByText('10:00 AM')).toBeInTheDocument()
    expect(screen.queryByText('9:00 AM')).not.toBeInTheDocument()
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

    await user.dblClick(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByText(/SE AGENDO TU TURNO/)).toBeInTheDocument()
    expect(requests).toBe(1)
  })

  it('says so when the day has no free hours', async () => {
    apiAnswers({ doctorAppointments: doctor.schedule.map((hour) => appointment(hour)) })

    await chooseUntilDay(userEvent.setup())

    expect(await screen.findByText('No hay horarios libres para este día.')).toBeInTheDocument()
  })

  it('warns when the hours cannot be loaded, and choosing the day again retries', async () => {
    const user = userEvent.setup()
    apiAnswers()
    server.use(http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.error(), { once: true }))

    await chooseUntilDay(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los horarios')

    await user.click(screen.getByRole('button', { name: 'Lunes' }))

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

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya no está libre')
    expect(screen.getByText('10:00 AM')).toBeInTheDocument()
    expect(screen.queryByText('9:00 AM')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmar' })).not.toBeInTheDocument()
  })

  it('warns and keeps the choice when the appointment cannot be saved', async () => {
    const user = userEvent.setup()
    apiAnswers()
    await chooseUntilDay(user)
    await user.click(await screen.findByText('9:00 AM'))
    server.use(http.post('*/v1/api/appointments/createAppointment', () => new HttpResponse(null, { status: 500 })))

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos agendar el turno')
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
  })
})
