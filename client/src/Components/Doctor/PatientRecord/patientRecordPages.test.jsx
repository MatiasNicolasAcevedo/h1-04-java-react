import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { DoctorProvider } from '../../../context/DoctorContext'
import { server } from '../../../test/msw/server'
import MainRecords from '../PatientRecords/MainRecords'
import MedicalHistory from './MedicalHistory/MedicalHistory'
import PatientMedication from './PatientMedication/PatientMedication'
import PatientStudy from './PatientStudy/PatientStudy'
import TreatmentFollowUp from './TreatmentFollowUp/TreatmentFollowUp'

const ana = { id: 7, name: 'Ana Gómez' }
const juan = { id: 8, name: 'Juan Pérez' }

const prescription = (id, medicationName, more) => ({
  id,
  active: true,
  medication: { medicationName },
  doseSize: '50 mg',
  doseFrequency: 'Una vez al día',
  indications: 'Con las comidas',
  datePrescription: '2026-12-01',
  ...more,
})

const records = {
  7: {
    medicalHistory: ['Cirugía en 2019', 'Primera línea\nSegunda línea'],
    treatments: [
      {
        id: 20,
        treatmentName: 'Hipertensión',
        indications: 'Bajar la presión',
        startDate: '2026-11-30',
        active: true,
        medicalPrescriptions: [
          prescription(1, 'Losartán'),
          prescription(2, 'Enalapril', { active: false }),
        ],
      },
      {
        id: 21,
        treatmentName: 'Dolor lumbar',
        indications: 'Reposo',
        startDate: '2026-01-02',
        active: false,
        medicalPrescriptions: [prescription(3, 'Ibuprofeno')],
      },
    ],
  },
  8: { medicalHistory: [], treatments: [] },
}

const ChangePatient = () => {
  const navigate = useNavigate()
  return <button onClick={() => navigate('/medicalHistory', { state: { patient: juan } })}>Ver a Juan</button>
}

const renderPage = (path, patient = ana) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  return render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: path, state: { patient } }]}>
        <ChangePatient />
        <Routes>
          <Route path='/record' element={<MainRecords patient={patient} />} />
          <Route path='/medicalHistory' element={<MedicalHistory />} />
          <Route path='/patientMedication' element={<PatientMedication />} />
          <Route path='/treatmentFollowUp' element={<TreatmentFollowUp />} />
          <Route path='/patientStudy' element={<PatientStudy />} />
        </Routes>
      </MemoryRouter>
    </DoctorProvider>
  )
}

const card = (title) => within(screen.getByRole('heading', { name: title }).closest('article'))
const titlesAfter = (heading) => {
  const all = screen.getAllByRole('heading')
  const rest = all.slice(all.indexOf(screen.getByRole('heading', { name: heading })) + 1)
  const end = rest.findIndex(({ tagName }) => tagName === 'H3')
  return (end < 0 ? rest : rest.slice(0, end)).map(({ textContent }) => textContent)
}

describe('record of the patient, seen by the doctor', () => {
  let files

  beforeEach(() => {
    files = { 7: [], 8: [] }
    server.use(
      http.get('*/v1/api/patients/getPatientById/:id', ({ params }) =>
        HttpResponse.json({ patient: records[params.id] })
      ),
      http.get('*/v1/api/patients/getPatientFiles/:id', ({ params }) => HttpResponse.json({ files: files[params.id] }))
    )
  })

  it.each([
    ['Historia Clinica', 'Cirugía en 2019'],
    ['Medicación', 'Losartán'],
    ['Tratamiento', 'Hipertensión'],
    ['Estudios', 'Archivo 1'],
  ])('«%s» opens the data of the chosen patient', async (link, text) => {
    files[7] = [btoa('%PDF-1.7')]
    renderPage('/record')

    await userEvent.click(screen.getByRole('link', { name: new RegExp(link) }))

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
  })

  it('separates the medication in use from the previous one', async () => {
    renderPage('/patientMedication')

    await screen.findByText('Losartán')
    expect(titlesAfter('Medicación actual')).toEqual(['Losartán'])
    // One was deactivated, and the other belongs to a treatment that ended
    expect(titlesAfter('Medicación anterior')).toEqual(['Enalapril', 'Ibuprofeno'])
    for (const text of [
      'Dosis: 50 mg',
      'Frecuencia: Una vez al día',
      'Indicaciones: Con las comidas',
      'Tratamiento: Hipertensión',
      'Recetada el 01/12/2026',
    ]) {
      expect(card('Losartán').getByText(text)).toBeInTheDocument()
    }
  })

  it('separates the treatments in progress from the previous ones', async () => {
    renderPage('/treatmentFollowUp')

    await screen.findByText('Hipertensión')
    expect(titlesAfter('Tratamientos actuales')).toEqual(['Hipertensión'])
    expect(titlesAfter('Tratamientos anteriores')).toEqual(['Dolor lumbar'])
    expect(card('Hipertensión').getByText('Bajar la presión')).toBeInTheDocument()
    expect(card('Hipertensión').getByText('Medicación: Losartán')).toBeInTheDocument()
    expect(card('Hipertensión').getByText('Desde el 30/11/2026')).toBeInTheDocument()
    expect(screen.getByText(/La adherencia.* todavía no se registran/)).toBeInTheDocument()
  })

  it('shows only the saved text of each entry of the history', async () => {
    renderPage('/medicalHistory')

    await screen.findByText('Cirugía en 2019')
    const entries = screen.getAllByRole('article').map(({ textContent }) => textContent)
    expect(entries).toEqual(records[7].medicalHistory)
  })

  it.each([
    ['/medicalHistory', { medicalHistory: null }, 'La historia clínica de este paciente no tiene entradas.'],
    ['/patientMedication', { treatments: null }, 'Este paciente no tiene medicación activa.'],
    ['/patientMedication', { treatments: [{ id: 1, medicalPrescriptions: null }] }, 'Este paciente no tiene medicación activa.'],
    ['/treatmentFollowUp', { treatments: null }, 'Este paciente no tiene tratamientos activos.'],
  ])('%s accepts a record with missing lists: %j', async (path, patient, message) => {
    server.use(http.get('*/v1/api/patients/getPatientById/:id', () => HttpResponse.json({ patient })))
    renderPage(path)

    expect(await screen.findByText(message)).toBeInTheDocument()
  })

  it('downloads a study with the type of its content', async () => {
    // jsdom does not have it
    const createObjectURL = vi.fn(() => 'blob:study')
    vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL: () => {} }))
    const names = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      names.push(this.download)
    })
    files[7] = [btoa('%PDF-1.7'), btoa('<script>alert(1)</script>')]
    renderPage('/patientStudy')

    await userEvent.click(await screen.findByRole('button', { name: 'Descargar archivo 1' }))
    await userEvent.click(screen.getByRole('button', { name: 'Descargar archivo 2' }))

    expect(card('Archivo 1').getByText('PDF')).toBeInTheDocument()
    expect(card('Archivo 2').getByText('Tipo de archivo desconocido')).toBeInTheDocument()
    expect(names).toEqual(['archivo-1.pdf', 'archivo-2.bin'])
    const blobs = createObjectURL.mock.calls.map(([blob]) => [blob.type, blob.size])
    expect(blobs).toEqual([['application/pdf', 8], ['application/octet-stream', 25]])
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it.each([
    ['/medicalHistory', 'La historia clínica de este paciente no tiene entradas.'],
    ['/patientMedication', 'Este paciente no tiene medicación activa.'],
    ['/treatmentFollowUp', 'Este paciente no tiene tratamientos activos.'],
    ['/patientStudy', 'La ficha de este paciente no tiene estudios cargados.'],
  ])('%s says when there is nothing to show', async (path, message) => {
    renderPage(path, juan)

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it.each(['/medicalHistory', '/patientMedication', '/treatmentFollowUp', '/patientStudy'])(
    '%s says when the API fails, and can try again',
    async (path) => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const fail = () => HttpResponse.json({}, { status: 500 })
      server.use(
        http.get('*/v1/api/patients/getPatientById/:id', fail, { once: true }),
        http.get('*/v1/api/patients/getPatientFiles/:id', fail, { once: true })
      )
      renderPage(path, juan)

      expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los datos del paciente')
      await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

      expect(await screen.findByText(/no tiene/)).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      vi.restoreAllMocks()
    }
  )

  it('does not show the data of a patient under the name of another', async () => {
    renderPage('/medicalHistory')
    await screen.findByText('Cirugía en 2019')

    // The answer for Juan never arrives, so what is seen is what there was before it
    server.use(http.get('*/v1/api/patients/getPatientById/8', () => new Promise(() => {})))
    await userEvent.click(screen.getByRole('button', { name: 'Ver a Juan' }))

    expect(screen.getByRole('heading', { name: 'Juan Pérez' })).toBeInTheDocument()
    expect(screen.queryByText('Cirugía en 2019')).not.toBeInTheDocument()
  })
})
