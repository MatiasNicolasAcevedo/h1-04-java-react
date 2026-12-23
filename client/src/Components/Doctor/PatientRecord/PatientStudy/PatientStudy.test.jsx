import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router-dom'
import { DoctorProvider } from '../../../../context/DoctorContext'
import { server } from '../../../../test/msw/server'
import { today } from '../../../../utils/dates'
import PatientStudy from './PatientStudy'

const bloodTest = { id: 1, name: 'Hemograma', date: '2026-03-10', type: 'LABORATORY', fileType: 'PDF' }
const xRay = { id: 2, name: 'Tórax', date: '2025-01-02', type: 'IMAGING', fileType: 'JPEG' }

const pdf = new File(['%PDF-1.7'], 'scan0001.pdf', { type: 'application/pdf' })
const uploadUrl = '*/v1/api/patients/uploadFile/7'

const renderPage = async (files) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  server.use(http.get('*/v1/api/patients/getPatientFiles/7', () => HttpResponse.json({ files })))
  render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: '/patientStudy', state: { patient: { id: 7, name: 'Ana Gómez' } } }]}>
        <PatientStudy />
      </MemoryRouter>
    </DoctorProvider>
  )
  await screen.findByRole('button', { name: 'Cargar estudio' })
}

const fillForm = async ({ file = pdf, name = 'Ecografía', date = '2025-06-01', type = 'Imágenes' } = {}) => {
  await userEvent.click(screen.getByRole('button', { name: 'Cargar estudio' }))
  await userEvent.upload(screen.getByLabelText(/^Archivo/), file, { applyAccept: false })
  await userEvent.type(screen.getByLabelText('Nombre del estudio'), name)
  fireEvent.change(screen.getByLabelText('Fecha del estudio'), { target: { value: date } })
  await userEvent.selectOptions(screen.getByLabelText('Tipo de estudio'), type)
}
const save = () => userEvent.click(screen.getByRole('button', { name: 'Guardar estudio' }))
const titles = () => screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)

describe('studies of the patient, seen by the doctor', () => {
  let uploads

  beforeEach(() => {
    uploads = []
    vi.spyOn(console, 'error').mockImplementation(() => {})
    server.use(
      http.post(uploadUrl, ({ request }) => {
        uploads.push(request.headers.get('Authorization'))
        return HttpResponse.json({
          file: { id: 3, name: 'Ecografía', date: '2025-06-01', type: 'IMAGING', fileType: 'PDF' },
        })
      })
    )
  })

  afterEach(() => vi.restoreAllMocks())

  it('shows the name, date and types of each study', async () => {
    await renderPage([bloodTest, xRay])

    const [first, second] = screen.getAllByRole('article').map((card) => card.textContent)
    expect(first).toMatch('HemogramaAnálisis de laboratorio10/03/2026 · PDF')
    expect(second).toMatch('TóraxImágenes02/01/2025 · Imagen JPG')
  })

  it('saves a study and shows it in its place, without the form', async () => {
    await renderPage([bloodTest, xRay])
    await fillForm({ name: ' Ecografía ' })
    // The form is read here because MSW cannot read a jsdom file from the request
    const fetch = vi.spyOn(globalThis, 'fetch')
    await save()

    expect(await screen.findByText('«Ecografía» quedó guardado en la ficha del paciente.')).toBeInTheDocument()
    expect(titles()).toEqual(['Hemograma', 'Ecografía', 'Tórax'])
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
    expect(uploads).toEqual(['Bearer test-token'])
    const [, { body }] = fetch.mock.calls.find(([url]) => url.includes('uploadFile'))
    expect(Object.fromEntries(body)).toEqual({ file: pdf, name: 'Ecografía', date: '2025-06-01', type: 'IMAGING' })
    expect(body.get('file').name).toBe('scan0001.pdf')
  })

  it('asks for every field before sending anything', async () => {
    await renderPage([])
    await userEvent.click(screen.getByRole('button', { name: 'Cargar estudio' }))
    await save()

    expect(screen.getByText('Elegí un archivo')).toBeInTheDocument()
    expect(screen.getAllByText('Este campo es obligatorio')).toHaveLength(3)
    expect(uploads).toHaveLength(0)

    await userEvent.type(screen.getByLabelText('Nombre del estudio'), 'H')
    expect(screen.getAllByText('Este campo es obligatorio')).toHaveLength(2)
  })

  it.each([
    ['a file of another type', { file: new File(['x'], 'a.html', { type: 'text/html' }) }, /tiene que ser un PDF/],
    ['an empty file', { file: new File([], 'a.pdf', { type: 'application/pdf' }) }, /tiene que ser un PDF/],
    ['a file over 10 MB', { file: new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'a.pdf', { type: 'application/pdf' }) }, /no puede superar los 10 MB/],
    ['a long name', { name: 'a'.repeat(101) }, 'No puede superar los 100 caracteres'],
    ['a future date', { date: '9999-01-01' }, 'La fecha no puede ser futura'],
  ])('does not send %s', async (_, field, message) => {
    await renderPage([])
    await fillForm(field)
    await save()

    expect(screen.getByText(message)).toBeInTheDocument()
    expect(uploads).toHaveLength(0)
  })

  it('accepts a study done today', async () => {
    await renderPage([])
    await fillForm({ date: today() })
    await save()

    expect(await screen.findByText(/quedó guardado/)).toBeInTheDocument()
  })

  it.each([
    [415, 'El archivo tiene que ser un PDF o una imagen PNG o JPG'],
    [413, 'El archivo no puede superar los 10 MB'],
    [500, 'No pudimos cargar el estudio. Probá de nuevo en unos minutos.'],
    ['no answer', /No pudimos confirmar si el estudio se cargó/],
  ])('says what happened after %s, and keeps the form to try again', async (status, message) => {
    server.use(
      http.post(uploadUrl, () => (status === 'no answer' ? HttpResponse.error() : HttpResponse.json({}, { status })), {
        once: true,
      })
    )
    await renderPage([])
    await fillForm()
    await save()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre del estudio')).toHaveValue('Ecografía')
    await save()

    expect(await screen.findByText(/quedó guardado/)).toBeInTheDocument()
    expect(screen.queryByText(message)).not.toBeInTheDocument()
  })

  it('downloads a study with its name, and says when it fails', async () => {
    // jsdom does not have it
    const createObjectURL = vi.fn(() => 'blob:study')
    vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL: () => {} }))
    const names = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      names.push(this.download)
    })
    server.use(
      http.get('*/v1/api/patients/downloadFile/7/1', () => HttpResponse.json({}, { status: 500 }), { once: true }),
      http.get('*/v1/api/patients/downloadFile/7/1', () =>
        HttpResponse.text('%PDF-1.7', { headers: { 'Content-Type': 'application/pdf' } })
      )
    )
    await renderPage([bloodTest])
    const download = screen.getByRole('button', { name: 'Descargar Hemograma' })

    await userEvent.click(download)
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos descargar el estudio')
    expect(names).toEqual([])

    await userEvent.click(download)
    await vi.waitFor(() => expect(names).toEqual(['Hemograma.pdf']))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    const [[blob]] = createObjectURL.mock.calls
    expect([blob.type, blob.size]).toEqual(['application/pdf', 8])
    vi.unstubAllGlobals()
  })
})
