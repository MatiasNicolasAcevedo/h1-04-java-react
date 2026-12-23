import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../test/msw/server'
import { renderWithProviders } from '../../../test/renderWithProviders'
import Patients from '../../Doctor/Patients/Patients'
import Turn from './Turn'
import TurnCalendar from './TurnCalendar/TurnCalendar'

const appointments = [
  { id: 1, typeOfAppointment: 'FOLLOW_UP', isActive: true },
  { id: 2, typeOfAppointment: 'SURGERY', isActive: false },
].map(({ id, ...rest }) => ({
  appointmentId: id, patientId: 1, fullnameDoctor: 'Martín Álvarez', fullnamePatient: 'Juan Perez',
  appointmentDay: 'MONDAY', appointmentHour: 'NINE_AM', ...rest,
}))

const renderAs = (role, page) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role, id: 1 }))
  renderWithProviders(page)
}

describe('screens that list appointments', () => {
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
    expect(screen.queryByText('No se encontraron citas')).not.toBeInTheDocument()
  })

  it('warns and keeps the appointment when it cannot be cancelled', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('*/v1/api/appointments/getByPatientId/1', () => HttpResponse.json(appointments)),
      http.delete('*/v1/api/appointments/deactivateAppointment/1', () => new HttpResponse(null, { status: 500 }))
    )
    renderAs('PATIENT', <Turn />)

    await user.click(await screen.findByRole('button', { name: 'Cancelar Turno' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cancelar el turno')
    expect(screen.getByText('Seguimiento')).toBeInTheDocument()
  })
})
