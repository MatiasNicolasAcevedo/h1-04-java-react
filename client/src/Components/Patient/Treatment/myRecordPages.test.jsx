import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../test/msw/server'
import { renderWithProviders } from '../../../test/renderWithProviders'
import MyHistory from './MyHistory'
import MyMedication from './MyMedication'
import MyStudies from './MyStudies'
import MyTreatments from './MyTreatments'
import Nutrition from './Nutrition'
import PhysicalActivity from './PhysicalActivity'

const prescription = (id, medicationName, active = true) => ({
  id, active, medication: { medicationName }, doseSize: '50 mg', doseFrequency: 'Una vez al día',
  indications: 'Con las comidas', datePrescription: '2026-12-01',
})
const treatments = [
  {
    id: 20, treatmentName: 'Hipertensión', indications: 'Bajar la presión', startDate: '2026-11-30', active: true,
    medicalPrescriptions: [prescription(1, 'Losartán'), prescription(2, 'Enalapril', false)],
  },
]
const bloodTest = { id: 5, name: 'Hemograma', date: '2026-03-10', type: 'LABORATORY', fileType: 'PDF' }

const answers = ({ treatments = [], files = [], medicalHistory = null }) =>
  server.use(
    http.get('*/v1/api/patients/getPatientById/7', () => HttpResponse.json({ patient: { treatments, medicalHistory } })),
    http.get('*/v1/api/patients/getPatientFiles/7', () => HttpResponse.json({ files }))
  )
const renderPage = (page) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'PATIENT', id: 7 }))
  renderWithProviders(page)
}

describe('record of the patient, seen by themselves', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  it('shows the medication they were prescribed, the current one first', async () => {
    answers({ treatments })
    renderPage(<MyMedication />)

    const [current, previous] = await screen.findAllByRole('article')
    expect(current).toHaveTextContent(/Losartán.*Dosis: 50 mg.*Frecuencia: Una vez al día.*Tratamiento: Hipertensión/)
    expect(previous).toHaveTextContent('Enalapril')
    expect(screen.getByRole('heading', { name: 'Medicación anterior' })).toBeInTheDocument()
  })

  it('shows their treatments', async () => {
    answers({ treatments })
    renderPage(<MyTreatments />)

    const card = within(await screen.findByRole('article'))
    expect(card.getByRole('heading', { name: 'Hipertensión' })).toBeInTheDocument()
    expect(card.getByText('Medicación: Losartán')).toBeInTheDocument()
  })

  it('shows everything the doctors wrote in their history, as they wrote it', async () => {
    answers({ medicalHistory: ['Cirugía en 2019', 'Primera línea\nSegunda línea'] })
    renderPage(<MyHistory />)

    const entries = (await screen.findAllByRole('article')).map((entry) => entry.textContent)
    expect(entries).toEqual(['Cirugía en 2019', 'Primera línea\nSegunda línea'])
  })

  it('downloads a study, and says when it fails', async () => {
    // jsdom does not have it
    vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL: () => 'blob:study', revokeObjectURL: () => {} }))
    const names = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      names.push(this.download)
    })
    answers({ files: [bloodTest] })
    server.use(
      http.get('*/v1/api/patients/downloadFile/7/5', () => HttpResponse.json({}, { status: 500 }), { once: true }),
      http.get('*/v1/api/patients/downloadFile/7/5', () => HttpResponse.text('%PDF-1.7'))
    )
    renderPage(<MyStudies />)
    const download = await screen.findByRole('button', { name: 'Descargar Hemograma' })

    await userEvent.click(download)
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos descargar el estudio')

    await userEvent.click(download)
    await vi.waitFor(() => expect(names).toEqual(['Hemograma.pdf']))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    // Only the doctor changes the record
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Volver', 'Descargar Hemograma',
    ])
    vi.unstubAllGlobals()
  })

  it.each([
    ['medication', <MyMedication key='page' />, 'No tenés medicación activa.'],
    ['treatments', <MyTreatments key='page' />, 'No tenés tratamientos activos.'],
    ['history', <MyHistory key='page' />, /Tu historia clínica todavía no tiene entradas/],
    ['studies', <MyStudies key='page' />, /Todavía no tenés estudios/],
  ])('%s: says when it fails, tries again, and says when there is nothing', async (_name, page, message) => {
    answers({})
    const fail = () => HttpResponse.json({}, { status: 500 })
    server.use(
      http.get('*/v1/api/patients/getPatientById/7', fail, { once: true }),
      http.get('*/v1/api/patients/getPatientFiles/7', fail, { once: true })
    )
    renderPage(page)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus datos')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it.each([
    ['exercise', <PhysicalActivity key='page' />],
    ['nutrition', <Nutrition key='page' />],
  ])('the plan of %s says that it is an example', (_name, page) => {
    renderPage(page)

    expect(screen.getByText(/Es un ejemplo.*no una indicación médica/)).toBeInTheDocument()
  })
})
