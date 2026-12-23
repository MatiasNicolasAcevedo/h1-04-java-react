import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { DoctorProvider } from '../../context/DoctorContext'
import { fixToday } from '../../test/fixedToday'
import { server } from '../../test/msw/server'
import Calendar from './Calendar/Calendar'
import Consultation from './Consultation/Consultation'
import MedicalHistory from './PatientRecord/MedicalHistory/MedicalHistory'
import PatientMedication from './PatientRecord/PatientMedication/PatientMedication'
import PatientStudy from './PatientRecord/PatientStudy/PatientStudy'
import TreatmentFollowUp from './PatientRecord/TreatmentFollowUp/TreatmentFollowUp'
import PatientRecords from './PatientRecords/PatientRecords'
import Recipe from './Recipe/Recipe'
import QueryCompletion from './QueryCompletion/QueryCompletion'
import PreviousConsultation from './PreviousConsultation/PreviousConsultation'

const patient = { id: 7, name: 'Ana Gómez', description: 'FOLLOW_UP', date: '2026-12-23', status: 'SCHEDULED', time: 'NINE_AM', image: 'ana.png' }

const renderPage = (path, state) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  return render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: path, state }]}>
        <Routes>
          <Route path='/doctorPatient' element={<h1>Turnos</h1>} />
          <Route path='/patientLists' element={<h1>Pacientes</h1>} />
          <Route path='/consultation' element={<Consultation />} />
          <Route path='/query-completion' element={<QueryCompletion />} />
          <Route path='/doctorRecipe' element={<Recipe />} />
          <Route path='/doctorCalendar' element={<Calendar />} />
          <Route path='/previous-consultation' element={<PreviousConsultation />} />
          <Route path='/patientRecord' element={<PatientRecords />} />
          <Route path='/medicalHistory' element={<MedicalHistory />} />
          <Route path='/patientMedication' element={<PatientMedication />} />
          <Route path='/patientStudy' element={<PatientStudy />} />
          <Route path='/treatmentFollowUp' element={<TreatmentFollowUp />} />
        </Routes>
      </MemoryRouter>
    </DoctorProvider>
  )
}

describe('doctor pages that need a patient', () => {
  fixToday()

  let requestedIds

  beforeEach(() => {
    requestedIds = []
    server.use(
      http.get('*/v1/api/patients/getPatientById/:id', ({ params }) => {
        requestedIds.push(params.id)
        return HttpResponse.json({
          patient: { user: {}, treatments: [], medicalHistory: [`Historia del paciente ${params.id}`] },
        })
      })
    )
  })

  it.each([
    ['/consultation', 'Turnos'],
    ['/previous-consultation', 'Turnos'],
    ['/query-completion', 'Turnos'],
    ['/doctorCalendar', 'Turnos'],
    ['/doctorRecipe', 'Turnos'],
    ['/patientRecord', 'Pacientes'],
    ['/medicalHistory', 'Pacientes'],
    ['/patientMedication', 'Pacientes'],
    ['/patientStudy', 'Pacientes'],
    ['/treatmentFollowUp', 'Pacientes'],
  ])('%s without a patient goes to the list to choose one', async (path, list) => {
    renderPage(path)

    expect(await screen.findByRole('heading', { name: list })).toBeInTheDocument()
    expect(requestedIds).toEqual([])
  })

  it.each(['/consultation', '/previous-consultation', '/patientRecord'])('%s shows the chosen patient', async (path) => {
    renderPage(path, { patient })

    expect(await screen.findByText('Ana Gómez')).toBeInTheDocument()
  })

  it.each([
    ['of today', {}, null],
    ['that was not attended in its day', { date: '2026-12-21' }, null],
    ['of another day', { date: '2026-12-28' }, 'Vas a poder iniciar la consulta el lunes 28 de diciembre.'],
    ['already attended', { status: 'ATTENDED' }, 'Ya atendiste este turno.'],
  ])('an appointment %s says if the consultation can start', async (_name, changes, reason) => {
    renderPage('/previous-consultation', { patient: { ...patient, ...changes } })

    expect(await screen.findByText('Ana Gómez')).toBeInTheDocument()
    const start = screen.queryByRole('button', { name: 'Iniciar consulta' })
    if (reason) {
      expect(screen.getByText(reason)).toBeInTheDocument()
      expect(start).not.toBeInTheDocument()
    } else {
      expect(start).toBeInTheDocument()
    }
  })

  it('opens the history of the patient in the consultation, not of whoever has the id of the doctor', async () => {
    renderPage('/consultation', { patient })

    await userEvent.click(await screen.findByRole('link', { name: /Historia Clinica/ }))

    expect(await screen.findByText('Historia del paciente 7')).toBeInTheDocument()
    expect(requestedIds).toEqual(['7'])
  })
})
