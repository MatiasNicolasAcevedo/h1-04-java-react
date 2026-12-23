import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../test/msw/server'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { Route, Routes, useLocation } from 'react-router-dom'
import PatientList from './PatientList'

const renderList = (patients, page = <PatientList />) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  server.use(
    http.get('*/v1/api/appointments/getByDoctorId/1', () =>
      HttpResponse.json(patients.map(([patientId, fullnamePatient], appointmentId) => ({ appointmentId, patientId, fullnamePatient })))
    )
  )
  renderWithProviders(page)
}
const names = () => screen.getAllByRole('link').map((link) => link.textContent)

describe('patients of the doctor', () => {
  it('shows each patient once, also when two have the same name', async () => {
    renderList([[1, 'Juan Perez'], [2, 'Ana Gómez'], [1, 'Juan Perez'], [3, 'Juan Perez']])

    await screen.findByLabelText('Buscar paciente')
    expect(names()).toEqual(['Ana Gómez', 'Juan Perez', 'Juan Perez'])
  })

  it('opens the record of the chosen patient', async () => {
    const Record = () => <p>Ficha {useLocation().state.patient.id}</p>
    renderList([[1, 'Juan Perez'], [3, 'Juan Perez']], (
      <Routes>
        <Route path='/' element={<PatientList />} />
        <Route path='/patientRecord' element={<Record />} />
      </Routes>
    ))

    await userEvent.click((await screen.findAllByRole('link', { name: 'Juan Perez' }))[1])

    expect(screen.getByText('Ficha 3')).toBeInTheDocument()
  })

  it('finds by any part of the name, with or without accents', async () => {
    renderList([[1, 'Juan Perez'], [2, 'Ana Gómez']])

    const search = await screen.findByLabelText('Buscar paciente')
    await userEvent.type(search, 'gomez')
    expect(names()).toEqual(['Ana Gómez'])

    await userEvent.type(search, 'x')
    expect(screen.getByText('No encontramos pacientes con ese nombre.')).toBeInTheDocument()
  })

  it('says how patients get there when there are none', async () => {
    renderList([])

    expect(await screen.findByText(/Todavía no tenés pacientes/)).toBeInTheDocument()
  })
})
