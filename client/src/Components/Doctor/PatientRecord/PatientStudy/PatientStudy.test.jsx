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
    [404, 'No pudimos cargar el estudio. Probá de nuevo en unos minutos.'],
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

  describe('when a study was added by mistake', () => {
    const removed = { ...xRay, removedAt: '2026-05-02T15:00:00.123456Z', removedBy: 'Laura Díaz' }
    const click = (name) => userEvent.click(screen.getByRole('button', { name }))

    it('corrects its details without asking for the file, and moves it to its place', async () => {
      const bodies = []
      server.use(
        http.put('*/v1/api/patients/updateFile/7/2', async ({ request }) => {
          bodies.push(await request.json())
          return HttpResponse.json({ file: { ...xRay, ...bodies.at(-1) } })
        })
      )
      await renderPage([bloodTest, xRay])

      await click('Corregir Tórax')
      expect(screen.queryByLabelText(/^Archivo/)).not.toBeInTheDocument()
      expect(screen.getByLabelText('Fecha del estudio')).toHaveValue('2025-01-02')
      expect(screen.getByLabelText('Tipo de estudio')).toHaveValue('IMAGING')
      await userEvent.type(screen.getByLabelText('Nombre del estudio'), ' de frente')
      fireEvent.change(screen.getByLabelText('Fecha del estudio'), { target: { value: '2026-04-01' } })
      await click('Guardar cambios')

      expect(await screen.findByText('Los datos de «Tórax de frente» quedaron corregidos.')).toBeInTheDocument()
      expect(bodies).toEqual([{ name: 'Tórax de frente', date: '2026-04-01', type: 'IMAGING' }])
      expect(titles()).toEqual(['Tórax de frente', 'Hemograma'])
    })

    it('keeps the study as it was when the correction is cancelled', async () => {
      await renderPage([bloodTest])

      await click('Corregir Hemograma')
      await userEvent.type(screen.getByLabelText('Nombre del estudio'), ' mal')
      await click('Cancelar')

      expect(titles()).toEqual(['Hemograma'])
    })

    it('opens one form at a time', async () => {
      await renderPage([bloodTest])

      await click('Corregir Hemograma')
      await click('Cargar estudio')

      expect(screen.getAllByRole('form')).toHaveLength(1)
      expect(screen.getByRole('form', { name: 'Cargar estudio' })).toBeInTheDocument()
    })

    it('removes it, shows who did it and when, and restores it', async () => {
      server.use(
        http.delete('*/v1/api/patients/removeFile/7/2', () => HttpResponse.json({})),
        http.get('*/v1/api/patients/getRemovedFiles/7', () => HttpResponse.json({ files: [removed] })),
        http.put('*/v1/api/patients/restoreFile/7/2', () => HttpResponse.json({ file: xRay }))
      )
      await renderPage([bloodTest, xRay])

      await click('Quitar Tórax')
      expect(await screen.findByText(/«Tórax» ya no está en la ficha/)).toBeInTheDocument()
      expect(titles()).toEqual(['Hemograma'])

      await click('Ver estudios quitados')
      expect(await screen.findByText('Quitado el 02/05/2026 por Laura Díaz')).toBeInTheDocument()
      await click('Restaurar Tórax')

      expect(await screen.findByText('«Tórax» volvió a la ficha del paciente.')).toBeInTheDocument()
      expect(titles()).toEqual(['Hemograma', 'Tórax'])
      expect(screen.getByText('No hay estudios quitados.')).toBeInTheDocument()
    })

    it.each([
      [500, /^No pudimos/],
      [404, /^Este estudio ya no está/],
    ])('says when a change fails with %s, and nothing changes', async (status, message) => {
      const fail = () => HttpResponse.json({}, { status })
      server.use(
        http.put('*/v1/api/patients/updateFile/7/1', fail),
        http.delete('*/v1/api/patients/removeFile/7/1', fail),
        http.get('*/v1/api/patients/getRemovedFiles/7', () => HttpResponse.json({ files: [removed] })),
        http.put('*/v1/api/patients/restoreFile/7/2', fail)
      )
      await renderPage([bloodTest])

      await click('Quitar Hemograma')
      expect(await screen.findByRole('alert')).toHaveTextContent(message)

      await click('Corregir Hemograma')
      await click('Guardar cambios')
      expect(await screen.findByRole('alert')).toHaveTextContent(message)
      await click('Cancelar')

      await click('Ver estudios quitados')
      await userEvent.click(await screen.findByRole('button', { name: 'Restaurar Tórax' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(message)
      expect(titles()).toEqual(['Hemograma', 'Tórax'])
    })

    // What opens or closes something else would take away the form or card that has to tell the result
    it.each([
      ['adding', 'Cargar estudio', async () => { await fillForm(); await save() }],
      ['correcting', 'Corregir Hemograma', async () => { await click('Corregir Hemograma'); await click('Guardar cambios') }],
      ['removing', null, () => click('Quitar Hemograma')],
      ['restoring', null, () => click('Restaurar Vieja')],
    ])('blocks the other changes while %s, and then says that it failed', async (_, opener, start) => {
      let answer
      const slowFailure = () =>
        new Promise((resolve) => {
          answer = () => resolve(HttpResponse.json({}, { status: 500 }))
        })
      server.use(
        http.post(uploadUrl, slowFailure),
        http.put('*/v1/api/patients/updateFile/7/1', slowFailure),
        http.delete('*/v1/api/patients/removeFile/7/1', slowFailure),
        http.put('*/v1/api/patients/restoreFile/7/9', slowFailure),
        http.get('*/v1/api/patients/getRemovedFiles/7', () =>
          HttpResponse.json({ files: [{ ...removed, id: 9, name: 'Vieja' }] })
        )
      )
      await renderPage([bloodTest, xRay])
      await click('Ver estudios quitados')
      await screen.findByText('Vieja')
      const others = ['Cargar estudio', 'Corregir Tórax', 'Quitar Tórax', 'Ocultar estudios quitados', 'Restaurar Vieja']
        .filter((name) => name !== opener)

      await start()
      await vi.waitFor(() => expect(answer).toBeDefined())
      for (const name of others) expect(screen.getByRole('button', { name })).toBeDisabled()
      answer()

      expect(await screen.findByRole('alert')).toHaveTextContent(/^No pudimos/)
      for (const name of others) expect(screen.getByRole('button', { name })).toBeEnabled()
    })

    it.each([
      ['Quitar Tórax', 'Corregir Hemograma', 'Guardar cambios'],
      ['Restaurar Vieja', 'Corregir Hemograma', 'Guardar cambios'],
      ['Quitar Tórax', 'Cargar estudio', 'Guardar estudio'],
    ])('does not save an open form until «%s» ends (%s)', async (other, opener, saveButton) => {
      let answer
      const slow = () =>
        new Promise((resolve) => {
          answer = () => resolve(HttpResponse.json({}, { status: 500 }))
        })
      const corrections = []
      server.use(
        http.put('*/v1/api/patients/updateFile/7/1', () => {
          corrections.push(1)
          return HttpResponse.json({ file: bloodTest })
        }),
        http.delete('*/v1/api/patients/removeFile/7/2', slow),
        http.put('*/v1/api/patients/restoreFile/7/9', slow),
        http.get('*/v1/api/patients/getRemovedFiles/7', () =>
          HttpResponse.json({ files: [{ ...removed, id: 9, name: 'Vieja' }] })
        )
      )
      await renderPage([bloodTest, xRay])
      await click('Ver estudios quitados')
      await screen.findByText('Vieja')
      if (opener === 'Cargar estudio') await fillForm()
      else await click(opener)

      await click(other)
      await vi.waitFor(() => expect(answer).toBeDefined())
      expect(screen.getByRole('button', { name: saveButton })).toBeDisabled()
      await userEvent.type(screen.getByLabelText('Nombre del estudio'), '{Enter}')
      answer()

      expect(await screen.findByRole('alert')).toHaveTextContent(/^No pudimos/)
      expect([...corrections, ...uploads]).toEqual([])
      expect(screen.getByRole('button', { name: saveButton })).toBeEnabled()
    })

    it('shows the new list of removed studies after another one is removed', async () => {
      const removedNow = []
      server.use(
        http.get('*/v1/api/patients/getRemovedFiles/7', () => HttpResponse.json({ files: removedNow })),
        http.delete('*/v1/api/patients/removeFile/7/2', () => {
          removedNow.push(removed)
          return HttpResponse.json({})
        })
      )
      await renderPage([xRay])
      await click('Ver estudios quitados')
      await screen.findByText('No hay estudios quitados.')

      await click('Quitar Tórax')
      await userEvent.click(await screen.findByRole('button', { name: 'Ver estudios quitados' }))

      expect(await screen.findByRole('button', { name: 'Restaurar Tórax' })).toBeInTheDocument()
    })

    it('says when the removed studies cannot be loaded, and can try again', async () => {
      const url = '*/v1/api/patients/getRemovedFiles/7'
      server.use(
        http.get(url, () => HttpResponse.json({}, { status: 500 }), { once: true }),
        http.get(url, () => HttpResponse.json({ files: [] }))
      )
      await renderPage([])

      await click('Ver estudios quitados')
      expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los estudios quitados')
      await click('Reintentar')

      expect(await screen.findByText('No hay estudios quitados.')).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })
})
