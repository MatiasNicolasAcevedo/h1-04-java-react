import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { DoctorProvider } from '../../../context/DoctorContext'
import { fixToday } from '../../../test/fixedToday'
import { server } from '../../../test/msw/server'
import PreviousConsultation from './PreviousConsultation'

const patient = { id: 7, appointmentId: 40, name: 'Ana Gómez', description: 'LAB', date: '2026-12-23', time: 'TWO_PM', status: 'SCHEDULED' }
const monday = 'Lunes 28 de diciembre'
const current = {
  appointmentId: 40, doctorId: 3, patientId: 7, appointmentDate: '2026-12-23', appointmentHour: 'TWO_PM',
  typeOfAppointment: 'LAB', appointmentDescription: 'Traer estudios', status: 'SCHEDULED',
}
const taken = { ...current, appointmentId: 41, appointmentDate: '2026-12-28', appointmentHour: 'NINE_AM' }

const apiAnswers = (appointments = [current, taken]) =>
  server.use(
    http.get('*/v1/api/doctors/getDoctorById/3', () =>
      HttpResponse.json({
        doctor: { workdays: ['MONDAY', 'WEDNESDAY'], schedule: ['NINE_AM', 'TEN_AM', 'TWO_PM'], appointments },
      })
    ),
    http.get('*/v1/api/patients/getPatientById/7', () =>
      HttpResponse.json({ patient: { appointments: [], treatments: [] } })
    )
  )

const updateAnswers = (answer) => {
  const requests = []
  server.use(
    http.put('*/v1/api/appointments/updateAppointment/:id', async ({ request, params }) => {
      const body = await request.json()
      requests.push({ id: params.id, ...body })
      return answer(body)
    })
  )
  return requests
}
const moved = (body) => HttpResponse.json({ ...current, ...body })

const openAppointment = (changes = {}) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 3 }))
  render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: '/previous-consultation', state: { patient: { ...patient, ...changes } } }]}>
        <Routes>
          <Route path='/previous-consultation' element={<><Link to='/doctorPatient'>Turnos</Link><PreviousConsultation /></>} />
          <Route path='/doctorPatient' element={<h1>Agenda</h1>} />
        </Routes>
      </MemoryRouter>
    </DoctorProvider>
  )
}
const press = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const offeredHours = () => screen.getAllByRole('button', { name: /[AP]M$/ }).map((button) => button.textContent)

// An answer that arrives when the test says so
const heldAnswer = () => {
  let release
  const held = new Promise((resolve) => { release = resolve })
  return { release, answer: async (body) => { await held; return moved(body) } }
}

describe('before the consultation', () => {
  fixToday()

  it('shows why the patient comes, and only their active treatments', async () => {
    apiAnswers()
    server.use(
      http.get('*/v1/api/patients/getPatientById/7', () =>
        HttpResponse.json({
          patient: {
            treatments: [
              { id: 1, treatmentName: 'Hipertensión', indications: 'Bajar la presión', active: true },
              { id: 2, treatmentName: 'Anemia', indications: 'Hierro', active: false },
            ],
          },
        })
      )
    )
    openAppointment({ reason: 'Traer estudios' })

    expect(await screen.findByText('Hipertensión')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Motivo del turno' }).nextSibling).toHaveTextContent('Traer estudios')
    expect(screen.queryByText('Anemia')).not.toBeInTheDocument()
  })
})

describe('rescheduling an appointment', () => {
  fixToday()

  it('moves it to the chosen date and hour, keeps the rest and shows the new date', async () => {
    apiAnswers()
    const requests = updateAnswers(moved)
    openAppointment()

    await press('Reagendar')
    await press(monday)
    expect(offeredHours()).toEqual(['10:00 AM', '2:00 PM'])
    await press('10:00 AM')
    await press('Confirmar el cambio')

    expect(await screen.findByText('¡Turno reagendado!')).toBeInTheDocument()
    expect(screen.getByText(/^Ana Gómez: lunes 28 de diciembre, 10:00 AM\./)).toBeInTheDocument()
    expect(requests).toEqual([
      {
        id: '40', doctorId: 3, patientId: 7, appointmentDate: '2026-12-28', appointmentHour: 'TEN_AM',
        typeOfAppointment: 'LAB', appointmentDescription: 'Traer estudios',
      },
    ])
    await press('Aceptar')
    expect(screen.getByText(monday)).toBeInTheDocument()
    expect(screen.getByText('Vas a poder iniciar la consulta el lunes 28 de diciembre.')).toBeInTheDocument()
  })

  it('can be left as it was', async () => {
    apiAnswers()
    openAppointment()

    await press('Reagendar')
    await press('Dejarlo como está')

    expect(screen.getByRole('button', { name: 'Iniciar consulta' })).toBeInTheDocument()
    expect(screen.getByText('Miércoles 23 de diciembre')).toBeInTheDocument()
  })

  it('warns and updates the hours when someone else took the chosen one', async () => {
    apiAnswers()
    updateAnswers(() => HttpResponse.json({ message: 'Busy' }, { status: 409 }))
    openAppointment()
    await press('Reagendar')
    await press(monday)
    await press('10:00 AM')
    apiAnswers([current, taken, { ...taken, appointmentId: 42, appointmentHour: 'TEN_AM' }])

    await press('Confirmar el cambio')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya no está disponible')
    await press(monday)
    expect(offeredHours()).toEqual(['2:00 PM'])
  })

  it('keeps the choice when it could not be saved', async () => {
    apiAnswers()
    updateAnswers(() => new HttpResponse(null, { status: 500 }))
    openAppointment()
    await press('Reagendar')
    await press(monday)
    await press('10:00 AM')

    await press('Confirmar el cambio')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos reagendar el turno')
    expect(screen.getByRole('button', { name: '10:00 AM' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('¡Turno reagendado!')).not.toBeInTheDocument()
  })

  it.each(['CANCELLED', 'ATTENDED'])('only offers the agenda when it was already %s', async (status) => {
    apiAnswers([{ ...current, status }])
    openAppointment()

    await press('Reagendar')

    expect(await screen.findByRole('alert')).toHaveTextContent('ya no se puede reagendar')
    expect(screen.queryByRole('button', { name: monday })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Volver a la agenda' }))
    expect(screen.getByRole('heading', { name: 'Agenda' })).toBeInTheDocument()
  })

  it('does not say it was moved when the patient cancelled it meanwhile', async () => {
    apiAnswers()
    updateAnswers((body) => HttpResponse.json({ ...current, ...body, status: 'CANCELLED' }))
    openAppointment()
    await press('Reagendar')
    await press(monday)
    await press('10:00 AM')
    apiAnswers([{ ...current, status: 'CANCELLED' }])

    await press('Confirmar el cambio')

    expect(await screen.findByRole('alert')).toHaveTextContent('ya no se puede reagendar')
    expect(screen.queryByText('¡Turno reagendado!')).not.toBeInTheDocument()
  })

  it('lets the doctor try again when the hours cannot be loaded', async () => {
    apiAnswers()
    server.use(http.get('*/v1/api/doctors/getDoctorById/3', () => new HttpResponse(null, { status: 500 })))
    openAppointment()
    await press('Reagendar')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus horarios')

    apiAnswers()
    await press('Reintentar')

    expect(await screen.findByRole('button', { name: monday })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('is saved once, with the choice that was confirmed', async () => {
    apiAnswers()
    const { release, answer } = heldAnswer()
    const requests = updateAnswers(answer)
    openAppointment()
    await press('Reagendar')
    await press(monday)
    await press('10:00 AM')

    await userEvent.dblClick(screen.getByRole('button', { name: 'Confirmar el cambio' }))
    await press('2:00 PM')
    release()

    expect(await screen.findByText(/^Ana Gómez: lunes 28 de diciembre, 10:00 AM\./)).toBeInTheDocument()
    expect(requests).toHaveLength(1)
  })

  it('does not bring back a doctor who left while it was being saved', async () => {
    apiAnswers()
    const { release, answer } = heldAnswer()
    const requests = updateAnswers(answer)
    openAppointment()
    await press('Reagendar')
    await press(monday)
    await press('10:00 AM')
    await press('Confirmar el cambio')
    await waitFor(() => expect(requests).toHaveLength(1))

    await userEvent.click(screen.getByRole('link', { name: 'Turnos' }))
    release()
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(screen.getByRole('heading', { name: 'Agenda' })).toBeInTheDocument()
  })

  it('is not offered for an attended appointment', async () => {
    apiAnswers()
    openAppointment({ status: 'ATTENDED' })

    expect(await screen.findByText('Ya atendiste este turno.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reagendar' })).not.toBeInTheDocument()
  })
})
