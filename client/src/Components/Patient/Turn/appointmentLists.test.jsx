import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../test/msw/server'
import { fixToday } from '../../../test/fixedToday'
import { renderWithProviders } from '../../../test/renderWithProviders'
import Patients from '../../Doctor/Patients/Patients'
import Turn from './Turn'
import TurnCalendar from './TurnCalendar/TurnCalendar'

const appointments = [
  { id: 1, typeOfAppointment: 'FOLLOW_UP', status: 'SCHEDULED' },
  { id: 2, typeOfAppointment: 'SURGERY', status: 'CANCELLED' },
].map(({ id, ...rest }) => ({
  appointmentId: id, patientId: 1, fullnameDoctor: 'Martín Álvarez', fullnamePatient: 'Juan Perez',
  appointmentDate: '2026-12-23', appointmentHour: 'NINE_AM', ...rest,
}))

const renderAs = (role, page) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role, id: 1 }))
  renderWithProviders(page)
}

describe('screens that list appointments', () => {
  fixToday()

  it.each([
    ['the appointments of the patient', 'PATIENT', <Turn key='turn' />],
    ['the calendar of the patient', 'PATIENT', <TurnCalendar key='calendar' />],
    ['the agenda of the doctor', 'DOCTOR', <Patients key='patients' />],
  ])('%s shows the active ones and not the cancelled ones', async (_name, role, page) => {
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(appointments)),
      http.get('*/v1/api/appointments/getByDoctorId/1', () => HttpResponse.json(appointments))
    )

    renderAs(role, page)

    expect(await screen.findByText(/Seguimiento/)).toBeInTheDocument()
    expect(screen.queryByText(/Cirugía/)).not.toBeInTheDocument()
  })

  it('does not say there are no appointments when they could not be loaded', async () => {
    server.use(http.get('*/v1/api/appointments/getByPatientId/1', () => new HttpResponse(null, { status: 500 })))

    renderAs('PATIENT', <Turn />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus turnos')
    expect(screen.queryByText('No tenés turnos próximos.')).not.toBeInTheDocument()
  })

  it('warns and keeps the appointment when it cannot be cancelled', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(appointments)),
      http.delete('*/v1/api/appointments/deactivateAppointment/1', () => new HttpResponse(null, { status: 500 }))
    )
    renderAs('PATIENT', <Turn />)

    await user.click(await screen.findByRole('button', { name: 'Cancelar turno' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cancelar el turno')
    expect(screen.getByText('Seguimiento')).toBeInTheDocument()
  })

  it('says so when the doctor attended the appointment meanwhile', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(appointments)),
      http.delete('*/v1/api/appointments/deactivateAppointment/1', () => HttpResponse.json({}, { status: 409 }))
    )
    renderAs('PATIENT', <Turn />)

    await user.click(await screen.findByRole('button', { name: 'Cancelar turno' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Este turno ya fue atendido')
  })
})

describe('appointments by date', () => {
  fixToday()

  const datedAppointments = [
    ['2027-01-04', 'NINE_AM', 'SCHEDULED', 'LAB'],
    ['2026-12-28', 'TWO_PM', 'SCHEDULED', 'IMAGING'],
    ['2026-12-28', 'NINE_AM', 'SCHEDULED', 'VACCINATION'],
    ['2026-12-23', 'SEVEN_AM', 'SCHEDULED', 'FOLLOW_UP'],
    ['2026-12-21', 'NINE_AM', 'ATTENDED', 'SURGERY'],
    ['2026-12-14', 'NINE_AM', 'SCHEDULED', 'DENTAL_CARE'],
  ].map(([appointmentDate, appointmentHour, status, typeOfAppointment], index) => ({
    appointmentId: index + 1, patientId: 1, fullnameDoctor: 'Martín Álvarez', fullnamePatient: 'Juan Perez',
    appointmentDate, appointmentHour, status, typeOfAppointment,
  }))

  beforeEach(() => {
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(datedAppointments)),
      http.get('*/v1/api/appointments/getByDoctorId/1', () => HttpResponse.json(datedAppointments))
    )
  })

  it('shows the patient the next ones first, and the previous ones apart with what happened', async () => {
    renderAs('PATIENT', <Turn />)

    const items = (await screen.findAllByRole('listitem')).map((item) => item.textContent)
    expect(items).toEqual([
      expect.stringMatching(/Miércoles 23 de diciembre, 7:00 AM.*Pendiente/),
      expect.stringMatching(/Lunes 28 de diciembre, 9:00 AM.*Pendiente/),
      expect.stringMatching(/Lunes 28 de diciembre, 2:00 PM.*Pendiente/),
      expect.stringMatching(/Lunes 4 de enero de 2027, 9:00 AM.*Pendiente/),
      expect.stringMatching(/Lunes 21 de diciembre, 9:00 AM.*Atendido/),
      expect.stringMatching(/Lunes 14 de diciembre, 9:00 AM.*Sin atender/),
    ])
    expect(screen.getAllByRole('button', { name: 'Cancelar turno' })).toHaveLength(4)
  })

  it('cancels the chosen one', async () => {
    const user = userEvent.setup()
    let cancelled
    server.use(
      http.delete('*/v1/api/appointments/deactivateAppointment/:id', ({ params }) => {
        cancelled = params.id
        return HttpResponse.json({ message: 'ok' })
      })
    )
    renderAs('PATIENT', <Turn />)
    await user.click((await screen.findAllByRole('button', { name: 'Cancelar turno' }))[1])
    expect(screen.getByText('Lunes 28 de diciembre, 9:00 AM, con Martín Álvarez.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByText('Turno cancelado')).toBeInTheDocument()
    expect(cancelled).toBe('3')
    expect(screen.queryByText('Vacunación')).not.toBeInTheDocument()
  })

  it('shows the patient the appointments of the day chosen in the calendar', async () => {
    const user = userEvent.setup()
    renderAs('PATIENT', <TurnCalendar />)
    expect(await screen.findByText('Seguimiento')).toBeInTheDocument()
    expect(screen.queryByText('Cirugía')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Lunes 21 de diciembre' }))

    expect(screen.getByText('Cirugía')).toBeInTheDocument()
    expect(screen.queryByText('Seguimiento')).not.toBeInTheDocument()
  })

  it('shows the doctor the agenda of today, and the one of any other day', async () => {
    const user = userEvent.setup()
    renderAs('DOCTOR', <Patients />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Turnos')
    expect(await screen.findByRole('heading', { level: 2 })).toHaveTextContent('Hoy, miércoles 23 de diciembre')
    expect(screen.getByText('Seguimiento')).toBeInTheDocument()
    expect(screen.queryByText('Cirugía')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Lun 21 de diciembre: 1 turno' }))
    expect(screen.getByText('Cirugía')).toBeInTheDocument()
    expect(screen.getByText('Atendido')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(screen.getAllByText(/^(Vacunación|Estudios por imágenes)$/).map((type) => type.textContent))
      .toEqual(['Vacunación', 'Estudios por imágenes'])

    await user.click(screen.getByRole('button', { name: /^Dom 3 de enero/ }))
    await user.click(screen.getByRole('button', { name: 'Ir al próximo: lunes 4 de enero de 2027' }))
    expect(screen.getByText('Laboratorio')).toBeInTheDocument()
  })
  it('names each day of the agenda with the text it shows, and the date and appointments after it', async () => {
    renderAs('DOCTOR', <Patients />)
    const monday = await screen.findByRole('button', { name: 'Lun 21 de diciembre: 1 turno' })

    expect(monday).toHaveTextContent(/^Lun 21$/)
    expect(screen.getByRole('button', { name: 'Mié 23 de diciembre: 1 turno' })).toHaveAttribute('aria-current', 'date')
    expect(screen.getByRole('button', { name: 'Sáb 26 de diciembre: 0 turnos' })).toBeInTheDocument()
  })
})
