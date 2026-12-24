import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { DoctorProvider } from '../../../context/DoctorContext'
import { server } from '../../../test/msw/server'
import Consultation from './Consultation'

// The recognition of the browser, which is looked for when the page is imported
const recognition = vi.hoisted(() => {
  const recognition = { start: vi.fn(), stop: vi.fn(), abort: vi.fn() }
  window.webkitSpeechRecognition = function () { return recognition }
  return recognition
})

const patient = { id: 7, appointmentId: 30, name: 'Ana Gómez', description: 'FOLLOW_UP', image: 'ana.png' }

const openConsultation = async () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: '/consultation', state: { patient } }]}>
        <Link to='/other'>Salir</Link>
        <Routes>
          <Route path='/consultation' element={<Consultation />} />
          <Route path='/query-completion' element={<h1>Resumen</h1>} />
          <Route path='/other' element={<h1>Otra pantalla</h1>} />
        </Routes>
      </MemoryRouter>
    </DoctorProvider>
  )
  return screen.findByRole('button', { name: 'Dictar las notas' })
}

const notes = () => screen.getByRole('textbox', { name: 'Notas de la consulta' })
const startDictating = async () => {
  await userEvent.click(await openConsultation())
  return screen.findByRole('button', { name: 'Escuchando... tocá para parar' })
}

describe('dictation with the server', () => {
  let track
  let requests
  let answer

  beforeEach(() => {
    track = { stop: vi.fn() }
    requests = []
    answer = () => HttpResponse.json({ text: 'Presión normal.' })
    vi.stubGlobal('MediaRecorder', class {
      state = 'inactive'
      mimeType = 'audio/webm;codecs=opus'
      start() { this.state = 'recording' }
      stop() {
        this.state = 'inactive'
        this.ondataavailable({ data: new Blob(['voice']) })
        this.onstop()
      }
    })
    navigator.mediaDevices = { getUserMedia: vi.fn(async () => ({ getTracks: () => [track] })) }
    server.use(
      http.get('*/v1/api/dictation/getStatus', () => HttpResponse.json({ enabled: true })),
      http.post('*/v1/api/dictation/transcribe', ({ request }) => {
        requests.push(request.headers.get('Authorization'))
        return answer()
      })
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    delete navigator.mediaDevices
  })

  it('says before dictating that the audio goes to Groq', async () => {
    expect(await openConsultation()).toHaveAccessibleDescription(/se envía a Groq, un servicio externo.*Justina no lo guarda/)
    expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled()
  })

  it('adds what was said to the notes, and turns off the microphone', async () => {
    await openConsultation()
    await userEvent.type(notes(), 'Sin fiebre.')
    await userEvent.click(screen.getByRole('button', { name: 'Dictar las notas' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Escuchando... tocá para parar' }))

    await waitFor(() => expect(notes()).toHaveValue('Sin fiebre. Presión normal.'))
    expect(requests).toEqual(['Bearer test-token'])
    expect(track.stop).toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar consulta' }))
    expect(await screen.findByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
  })

  it('does not finish the consultation in the middle of a dictation', async () => {
    const stop = await startDictating()
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar consulta' }))

    expect(await screen.findByText(/Todavía hay un dictado en curso/)).toBeInTheDocument()
    await userEvent.click(stop)
    await waitFor(() => expect(notes()).toHaveValue('Presión normal.'))
    expect(screen.queryByText(/Todavía hay un dictado en curso/)).not.toBeInTheDocument()
  })

  it('keeps the recording to try again when it could not be transcribed', async () => {
    answer = () => new HttpResponse(null, { status: 502 })
    await userEvent.click(await startDictating())
    expect(await screen.findByText(/No se pudo pasar el audio a texto/)).toBeInTheDocument()

    answer = () => HttpResponse.json({ text: 'Presión normal.' })
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar con lo que ya grabaste' }))

    await waitFor(() => expect(notes()).toHaveValue('Presión normal.'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['nobody spoke', () => HttpResponse.json({ text: '' }), /No se escuchó ninguna voz/],
    ['there are too many dictations', () => new HttpResponse(null, { status: 429 }), /Esperá un minuto/],
  ])('says so when %s', async (_, response, message) => {
    answer = response
    await userEvent.click(await startDictating())

    expect(await screen.findByText(message)).toBeInTheDocument()
  })

  it('explains how to continue without permission for the microphone', async () => {
    navigator.mediaDevices.getUserMedia.mockRejectedValue(new DOMException('', 'NotAllowedError'))
    await userEvent.click(await openConsultation())

    expect(await screen.findByText(/no tiene permiso para usar el micrófono/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dictar las notas' })).toBeEnabled()
  })

  it('turns off the microphone and sends nothing when the doctor leaves', async () => {
    await startDictating()
    await userEvent.click(screen.getByRole('link', { name: 'Salir' }))

    expect(track.stop).toHaveBeenCalled()
    expect(requests).toEqual([])
  })

  it('never turns on the microphone when the doctor left before allowing it', async () => {
    let allow
    navigator.mediaDevices.getUserMedia.mockReturnValue(new Promise((resolve) => { allow = resolve }))
    const start = vi.spyOn(MediaRecorder.prototype, 'start')
    await userEvent.click(await openConsultation())
    await userEvent.click(screen.getByRole('link', { name: 'Salir' }))

    await act(async () => allow({ getTracks: () => [track] }))

    expect(track.stop).toHaveBeenCalled()
    expect(start).not.toHaveBeenCalled()
  })
})

describe('dictation with the browser, when the server has no key', () => {
  it('says before dictating that the audio may leave the browser', async () => {
    expect(await openConsultation()).toHaveAccessibleDescription(/tu navegador puede enviar el audio/)
  })

  it('adds every sentence, also the last one, which arrives after stopping', async () => {
    const stop = await startDictating()
    const first = [{ transcript: 'Presión normal' }]
    act(() => recognition.onresult({ resultIndex: 0, results: [first] }))
    await userEvent.click(stop)
    act(() => {
      recognition.onresult({ resultIndex: 1, results: [first, [{ transcript: ' sin fiebre' }]] })
      recognition.onend()
    })

    expect(notes()).toHaveValue('Presión normal sin fiebre')
    expect(screen.getByRole('button', { name: 'Dictar las notas' })).toBeEnabled()
  })

  it('stops listening and says why when the browser fails', async () => {
    await startDictating()
    act(() => {
      recognition.onerror({ error: 'not-allowed' })
      recognition.onend()
    })

    expect(screen.getByText(/no tiene permiso para usar el micrófono/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dictar las notas' })).toBeEnabled()
  })
})
