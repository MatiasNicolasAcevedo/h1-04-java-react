import { useContext, useEffect } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import DoctorContext from '../../../context/DoctorContext'
import { server } from '../../../test/msw/server'
import { fixToday } from '../../../test/fixedToday'
import { renderWithProviders } from '../../../test/renderWithProviders'
import Calendar from './Calendar'

const ana = { id: 7, name: 'Ana Gómez' }
const monday = 'Lunes 28 de diciembre'
const friday = 'Viernes 25 de diciembre'
const appointment = (appointmentHour, status = 'SCHEDULED') => ({ appointmentDate: '2026-12-28', appointmentHour, status })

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
  fixToday()

  it('books the chosen day, hour and type for the patient of the consultation', async () => {
    apiAnswers()
    const requests = bookingAnswers(created)
    openCalendar()

    await userEvent.selectOptions(await screen.findByLabelText('Tipo de turno'), 'Laboratorio')
    await choose(monday)
    await choose('2:00 PM')
    await choose('Agendar')

    expect(await screen.findByText('¡Turno agendado!')).toBeInTheDocument()
    expect(screen.getByText('Ana Gómez: lunes 28 de diciembre, 2:00 PM')).toBeInTheDocument()
    expect(requests).toEqual([
      {
        doctorId: 3,
        patientId: 7,
        appointmentDate: '2026-12-28',
        appointmentHour: 'TWO_PM',
        typeOfAppointment: 'LAB',
        appointmentDescription: 'Consulta programada',
      },
    ])
  })

  it('offers only the days the doctor works and the hours that neither of them has taken', async () => {
    apiAnswers({
      doctorAppointments: [appointment('NINE_AM')],
      patientAppointments: [appointment('TEN_AM'), appointment('TWO_PM', 'CANCELLED')],
    })
    openCalendar()

    await choose(monday)
    expect(offeredHours()).toEqual(['2:00 PM'])
    expect(screen.getByRole('button', { name: 'Martes 29 de diciembre' })).toBeDisabled()

    await choose(friday)
    expect(offeredHours()).toEqual(['9:00 AM', '10:00 AM', '2:00 PM'])
  })

  it('offers the same hour of another week', async () => {
    apiAnswers({ doctorAppointments: [appointment('NINE_AM')] })
    openCalendar()

    await choose('Mes siguiente')
    await choose('Lunes 4 de enero de 2027')

    expect(offeredHours()).toEqual(['9:00 AM', '10:00 AM', '2:00 PM'])
  })

  it('warns and updates the hours when someone else took the chosen one', async () => {
    apiAnswers()
    bookingAnswers(() => HttpResponse.json({ message: 'Busy' }, { status: 409 }))
    openCalendar()
    await choose(monday)
    await choose('9:00 AM')
    apiAnswers({ doctorAppointments: [appointment('NINE_AM')] })

    await choose('Agendar')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya no está disponible')
    expect(screen.queryByText('¡Turno agendado!')).not.toBeInTheDocument()
    await choose(monday)
    expect(offeredHours()).toEqual(['10:00 AM', '2:00 PM'])
  })

  it('does not say it was booked when it was not', async () => {
    apiAnswers()
    bookingAnswers(() => HttpResponse.json({ message: 'Error' }, { status: 500 }))
    openCalendar()
    await choose(monday)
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
    expect(screen.queryByRole('button', { name: monday })).not.toBeInTheDocument()

    apiAnswers()
    await choose('Reintentar')

    expect(await screen.findByRole('button', { name: monday })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('books once when Agendar is clicked twice', async () => {
    apiAnswers()
    const requests = bookingAnswers(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30))
      return created()
    })
    openCalendar()
    await choose(monday)
    await choose('9:00 AM')

    await userEvent.dblClick(screen.getByRole('button', { name: 'Agendar' }))

    expect(await screen.findByText('¡Turno agendado!')).toBeInTheDocument()
    expect(requests).toHaveLength(1)
  })

  it('does not let the doctor change the appointment while it is being saved', async () => {
    let answer
    const pending = new Promise((resolve) => { answer = resolve })
    apiAnswers()
    bookingAnswers(async () => {
      await pending
      return created()
    })
    openCalendar()
    await choose(monday)
    await choose('9:00 AM')
    await choose('Agendar')

    expect(screen.getByLabelText('Tipo de turno')).toBeDisabled()
    await choose('10:00 AM')
    answer()

    expect(await screen.findByText('Ana Gómez: lunes 28 de diciembre, 9:00 AM')).toBeInTheDocument()
  })

  it('asks for the hour again when the day changes', async () => {
    apiAnswers()
    openCalendar()
    await choose(monday)
    await choose('9:00 AM')

    await choose(friday)

    expect(screen.queryByRole('button', { name: 'Agendar' })).not.toBeInTheDocument()
  })
})
