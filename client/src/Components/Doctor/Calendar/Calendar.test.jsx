import { useContext, useEffect } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import DoctorContext from '../../../context/DoctorContext'
import { server } from '../../../test/msw/server'
import { renderWithProviders } from '../../../test/renderWithProviders'
import Calendar from './Calendar'

const ana = { id: 7, name: 'Ana Gómez' }
const appointment = (appointmentHour, isActive = true) => ({ appointmentDay: 'MONDAY', appointmentHour, isActive })

const CalendarOfAna = () => {
  const { consultationPatient, setConsultationPatient } = useContext(DoctorContext)
  useEffect(() => setConsultationPatient(ana), [setConsultationPatient])
  return consultationPatient && <Calendar />
}

const apiAnswers = ({ doctorAppointments = [], patientAppointments = [] } = {}) =>
  server.use(
    http.get('*/v1/api/doctors/getDoctorById/3', () =>
      HttpResponse.json({
        doctor: {
          workdays: ['FRIDAY', 'MONDAY'],
          schedule: ['TWO_PM', 'NINE_AM', 'TEN_AM'],
          appointments: doctorAppointments,
        },
      })
    ),
    http.get('*/v1/api/patients/getPatientById/7', () =>
      HttpResponse.json({ patient: { appointments: patientAppointments } })
    )
  )

const bookingAnswers = (answer) => {
  const requests = []
  server.use(
    http.post('*/v1/api/appointments/createAppointment', async ({ request }) => {
      requests.push(await request.json())
      return answer()
    })
  )
  return requests
}
const created = () => HttpResponse.json({ message: 'ok' }, { status: 201 })

const openCalendar = () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 3 }))
  renderWithProviders(<CalendarOfAna />)
}
const choose = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const offeredHours = () => screen.getAllByRole('button', { name: /[AP]M$/ }).map((button) => button.textContent)

describe('next appointment chosen by the doctor', () => {
  it('books the chosen day, hour and type for the patient of the consultation', async () => {
    apiAnswers()
    const requests = bookingAnswers(created)
    openCalendar()

    await userEvent.selectOptions(await screen.findByLabelText('Tipo de turno'), 'Laboratorio')
    await choose('Lunes')
    await choose('2:00 PM')
    await choose('Agendar')

    expect(await screen.findByText('¡Turno agendado!')).toBeInTheDocument()
    expect(screen.getByText('Ana Gómez: Lunes, 2:00 PM')).toBeInTheDocument()
    expect(requests).toEqual([
      {
        doctorId: 3,
        patientId: 7,
        appointmentDay: 'MONDAY',
        appointmentHour: 'TWO_PM',
        typeOfAppointment: 'LAB',
        appointmentDescription: 'Consulta programada',
      },
    ])
  })

  it('offers only the days the doctor works and the hours that neither of them has taken', async () => {
    apiAnswers({
      doctorAppointments: [appointment('NINE_AM')],
      patientAppointments: [appointment('TEN_AM'), appointment('TWO_PM', false)],
    })
    openCalendar()

    await choose('Lunes')
    expect(offeredHours()).toEqual(['2:00 PM'])
    expect(screen.queryByRole('button', { name: 'Martes' })).not.toBeInTheDocument()

    await choose('Viernes')
    expect(offeredHours()).toEqual(['9:00 AM', '10:00 AM', '2:00 PM'])
  })

  it('warns and updates the hours when someone else took the chosen one', async () => {
    apiAnswers()
    bookingAnswers(() => HttpResponse.json({ message: 'Busy' }, { status: 409 }))
    openCalendar()
    await choose('Lunes')
    await choose('9:00 AM')
    apiAnswers({ doctorAppointments: [appointment('NINE_AM')] })

    await choose('Agendar')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya no está disponible')
    expect(screen.queryByText('¡Turno agendado!')).not.toBeInTheDocument()
    await choose('Lunes')
    expect(offeredHours()).toEqual(['10:00 AM', '2:00 PM'])
  })

  it('does not say it was booked when it was not', async () => {
    apiAnswers()
    bookingAnswers(() => HttpResponse.json({ message: 'Error' }, { status: 500 }))
    openCalendar()
    await choose('Lunes')
    await choose('9:00 AM')

    await choose('Agendar')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos agendar el turno')
    expect(screen.queryByText('¡Turno agendado!')).not.toBeInTheDocument()
  })

  it('warns when the hours cannot be loaded', async () => {
    apiAnswers()
    server.use(http.get('*/v1/api/patients/getPatientById/7', () => HttpResponse.error()))
    openCalendar()

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus horarios')
    expect(screen.queryByRole('button', { name: 'Lunes' })).not.toBeInTheDocument()

    apiAnswers()
    await choose('Reintentar')

    expect(await screen.findByRole('button', { name: 'Lunes' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('books once when Agendar is clicked twice', async () => {
    apiAnswers()
    const requests = bookingAnswers(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30))
      return created()
    })
    openCalendar()
    await choose('Lunes')
    await choose('9:00 AM')

    await userEvent.dblClick(screen.getByRole('button', { name: 'Agendar' }))

    expect(await screen.findByText('¡Turno agendado!')).toBeInTheDocument()
    expect(requests).toHaveLength(1)
  })

  it('asks for the hour again when the day changes', async () => {
    apiAnswers()
    openCalendar()
    await choose('Lunes')
    await choose('9:00 AM')

    await choose('Viernes')

    expect(screen.queryByRole('button', { name: 'Agendar' })).not.toBeInTheDocument()
  })
})
