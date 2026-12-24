import { useContext } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import DoctorContext, { DoctorProvider } from '../../context/DoctorContext'
import { fixToday } from '../../test/fixedToday'
import { server } from '../../test/msw/server'
import Calendar from './Calendar/Calendar'
import Consultation from './Consultation/Consultation'
import MedicalHistory from './PatientRecord/MedicalHistory/MedicalHistory'
import QueryCompletion from './QueryCompletion/QueryCompletion'
import Recipe from './Recipe/Recipe'
import RecipeRegister from './Recipe/RecipeRegister'

// The notes can only be written in a browser that recognizes speech, and it is checked when the page is imported
const microphone = vi.hoisted(() => {
  const microphone = {
    on: false,
    start() { this.on = true },
    stop() {
      this.on = false
      this.onend?.()
    },
    abort() { this.on = false },
    hear(text) { if (this.on) this.onresult({ resultIndex: 0, results: [[{ transcript: text }]] }) },
  }
  window.webkitSpeechRecognition = function () { return microphone }
  return microphone
})

const ana = { id: 7, appointmentId: 30, name: 'Ana Gómez', description: 'FOLLOW_UP', image: 'ana.png' }
const luis = { id: 8, name: 'Luis Paz', description: 'SURGERY', image: 'luis.png' }

const Appointments = () => {
  const { logout, notes, recognizedText } = useContext(DoctorContext)
  return (
    <>
      <h1>Turnos</h1>
      <Link to='/consultation' state={{ patient: luis }}>Atender a Luis</Link>
      <Link to='/query-completion'>Resumen</Link>
      <button onClick={logout}>Salir</button>
      <output>{notes + recognizedText}</output>
    </>
  )
}

// Like choosing an older entry in the history of the browser
const JumpToTheFirstPage = () => {
  const navigate = useNavigate()
  return <button onClick={() => navigate(-3)}>Ir al principio</button>
}

const startConsultation = () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: '/consultation', state: { patient: ana } }]}>
        <JumpToTheFirstPage />
        <Link to='/consultation' state={{ patient: luis }}>Ir a la consulta de Luis</Link>
        <Routes>
          <Route path='/doctorPatient' element={<Appointments />} />
          <Route path='/consultation' element={<Consultation />} />
          <Route path='/query-completion' element={<QueryCompletion />} />
          <Route path='/medicalHistory' element={<MedicalHistory />} />
          <Route path='/doctorCalendar' element={<Calendar />} />
          <Route path='/doctorRecipe' element={<Recipe />} />
          <Route path='/doctorRecipeRegister' element={<RecipeRegister />} />
        </Routes>
      </MemoryRouter>
    </DoctorProvider>
  )
}

const finishConsultation = async (notes) => {
  if (notes) await userEvent.type(await screen.findByRole('textbox'), notes)
  await userEvent.click(await screen.findByRole('button', { name: 'Finalizar consulta' }))
  expect(await screen.findByText('Resumen de la consulta')).toBeInTheDocument()
}

const closeSummary = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Terminar' }))
  expect(await screen.findByRole('heading', { name: 'Turnos' })).toBeInTheDocument()
}

const saveSummary = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Guardar notas y terminar' }))
  await screen.findByText('Las notas quedaron guardadas en la historia clínica.')
  // The message closes by clicking outside of it
  await userEvent.click(screen.getByText('¡Listo!').closest('.fixed'))
  expect(await screen.findByRole('heading', { name: 'Turnos' })).toBeInTheDocument()
}

describe('summary of a consultation', () => {
  fixToday()

  let savedNotes
  let attended

  beforeEach(() => {
    savedNotes = []
    attended = []
    server.use(
      http.get('*/v1/api/doctors/getAllDoctors', () => HttpResponse.json({ doctors: [] })),
      http.get('*/v1/api/doctors/getDoctorById/1', () =>
        HttpResponse.json({ doctor: { workdays: ['MONDAY'], schedule: ['NINE_AM'], appointments: [] } })
      ),
      http.get('*/v1/api/patients/getPatientById/7', () => 
        HttpResponse.json({ patient: { appointments: [], treatments: [{ id: 20, treatmentName: 'Dolor' }] } })
      ),
      http.get('*/v1/api/medications/getAllMedications', () =>
        HttpResponse.json([{ medicationId: 5, medicationName: 'Paracetamol' }])
      ),
      http.post('*/v1/api/medical-prescriptions/createMedicalPrescription', () => HttpResponse.json({ id: 90 }, { status: 201 })),
      http.put('*/v1/api/treatments/addMedicalPrescription/20', () => HttpResponse.json({ treatment: {} })),
      http.post('*/v1/api/appointments/createAppointment', () => HttpResponse.json({ message: 'ok' }, { status: 201 })),
      http.put('*/v1/api/appointments/attendAppointment/:id', ({ params }) => {
        attended.push(params.id)
        return HttpResponse.json({ status: 'ATTENDED' })
      }),
      http.put('*/v1/api/patients/addMedicalHistory/:id', async ({ params, request }) => {
        savedNotes.push([params.id, (await request.json()).medicalHistoryEntry])
        return HttpResponse.json({ patient: {} })
      })
    )
  })

  it('saves the notes in the medical history of the patient', async () => {
    startConsultation()
    await finishConsultation(' Presión normal ')

    await saveSummary()

    expect(savedNotes).toEqual([['7', 'Presión normal']])
  })

  it('warns that the patient reads the notes, where they are written and before saving them', async () => {
    startConsultation()
    expect(await screen.findByText('El paciente puede leer estas notas en su historia clínica.')).toBeInTheDocument()

    await finishConsultation('Presión normal')
    expect(screen.getByText('Al guardarlas, el paciente las puede leer en su historia clínica.')).toBeInTheDocument()
  })

  it('does not save anything when there are no notes', async () => {
    startConsultation()
    await finishConsultation()

    expect(screen.getByText('No hay notas para guardar.')).toBeInTheDocument()
    await closeSummary()

    expect(savedNotes).toEqual([])
  })

  it('does not say the notes were saved when they were not, and lets the doctor retry', async () => {
    server.use(
      http.put('*/v1/api/patients/addMedicalHistory/:id', () => new HttpResponse(null, { status: 500 }), { once: true })
    )
    startConsultation()
    await finishConsultation('Presión normal')

    await userEvent.click(screen.getByRole('button', { name: 'Guardar notas y terminar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos guardar las notas')
    expect(screen.queryByText('¡Listo!')).not.toBeInTheDocument()
    expect(screen.getByText('Presión normal')).toBeInTheDocument()

    await saveSummary()
    expect(savedNotes).toEqual([['7', 'Presión normal']])
  })

  it('marks the appointment as attended, with or without notes', async () => {
    startConsultation()
    await finishConsultation('Presión normal')
    expect(attended).toEqual([])
    await saveSummary()
    expect(attended).toEqual(['30'])

    await userEvent.click(screen.getByRole('button', { name: 'Ir al principio' }))
    await finishConsultation()
    await closeSummary()
    expect(attended).toEqual(['30', '30'])
  })

  it('does not mark it as attended when the notes were not saved', async () => {
    server.use(http.put('*/v1/api/patients/addMedicalHistory/:id', () => new HttpResponse(null, { status: 500 })))
    startConsultation()
    await finishConsultation('Presión normal')

    await userEvent.click(screen.getByRole('button', { name: 'Guardar notas y terminar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos guardar las notas')
    expect(attended).toEqual([])
  })

  it('retries only the attended mark when the notes were already saved', async () => {
    server.use(
      http.put('*/v1/api/appointments/attendAppointment/30', () => new HttpResponse(null, { status: 500 }), { once: true })
    )
    startConsultation()
    await finishConsultation('Presión normal')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar notas y terminar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos marcar el turno como atendido')

    await closeSummary()

    expect(savedNotes).toHaveLength(1)
    expect(attended).toEqual(['30'])
  })

  it('lets the doctor finish when the patient cancelled the appointment meanwhile', async () => {
    server.use(http.put('*/v1/api/appointments/attendAppointment/30', () => HttpResponse.json({}, { status: 409 })))
    startConsultation()
    await finishConsultation()
    await userEvent.click(screen.getByRole('button', { name: 'Terminar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('puede que lo hayan cancelado')

    await closeSummary()
  })

  it('saves the notes once when the button is clicked twice', async () => {
    server.use(
      http.put('*/v1/api/patients/addMedicalHistory/:id', async ({ request }) => {
        savedNotes.push(await request.json())
        await new Promise((resolve) => setTimeout(resolve, 30))
        return HttpResponse.json({ patient: {} })
      })
    )
    startConsultation()
    await finishConsultation('Presión normal')

    await userEvent.dblClick(screen.getByRole('button', { name: 'Guardar notas y terminar' }))

    expect(await screen.findByText('¡Listo!')).toBeInTheDocument()
    expect(savedNotes).toHaveLength(1)
  })

  it('keeps the notes when looking at the medical history and coming back', async () => {
    startConsultation()
    await userEvent.type(await screen.findByRole('textbox'), 'Presión normal')
    await userEvent.click(screen.getByRole('link', { name: /Historia clínica/ }))

    await userEvent.click(await screen.findByRole('button', { name: 'Volver' }))

    expect(await screen.findByRole('textbox')).toHaveValue('Presión normal')
    await finishConsultation()
    expect(screen.getByText('Presión normal')).toBeInTheDocument()
  })

  it('keeps the notes that could not be saved when going back to the consultation, and forgets the saved ones', async () => {
    server.use(
      http.put('*/v1/api/patients/addMedicalHistory/:id', () => new HttpResponse(null, { status: 500 }), { once: true })
    )
    const goBack = () => userEvent.click(screen.getByRole('button', { name: 'Volver' }))
    startConsultation()
    await finishConsultation('Presión normal')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar notas y terminar' }))
    await screen.findByRole('alert')

    await goBack()
    expect(await screen.findByRole('textbox')).toHaveValue('Presión normal')

    await finishConsultation(' y estable')
    await saveSummary()
    expect(savedNotes).toEqual([['7', 'Presión normal y estable']])

    await userEvent.click(screen.getByRole('button', { name: 'Ir al principio' }))
    expect(await screen.findByRole('textbox')).toHaveValue('')
  })

  it.each([
    [200, '', 1],
    [500, 'Presión normal', 0],
  ])('waits for the answer when going back while saving (%i)', async (status, notesLeft, saves) => {
    let answer
    const pending = new Promise((resolve) => { answer = resolve })
    server.use(
      http.put('*/v1/api/patients/addMedicalHistory/:id', async ({ request }) => {
        await pending
        if (status === 200) savedNotes.push(await request.json())
        return HttpResponse.json({ patient: {} }, { status })
      }, { once: true })
    )
    startConsultation()
    await finishConsultation('Presión normal')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar notas y terminar' }))

    await userEvent.click(screen.getByRole('button', { name: 'Volver' }))
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Finalizar consulta' })).not.toBeInTheDocument()
    answer()

    expect(await screen.findByRole('textbox')).toHaveValue(notesLeft)
    expect(savedNotes).toHaveLength(saves)
  })

  it('does not show the unsaved notes of a patient in the consultation of another', async () => {
    startConsultation()
    await finishConsultation('Presión normal')

    await userEvent.click(screen.getByRole('link', { name: 'Ir a la consulta de Luis' }))

    expect(await screen.findByRole('textbox')).toHaveValue('')
  })

  it('asks to shorten notes longer than what the API accepts before leaving the consultation', async () => {
    startConsultation()
    await userEvent.click(await screen.findByRole('textbox'))
    await userEvent.paste('a'.repeat(5001))

    await userEvent.click(screen.getByRole('button', { name: 'Finalizar consulta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('no pueden superar los 5000 caracteres')
    expect(screen.getByRole('textbox')).toHaveValue('a'.repeat(5001))
  })

  it('shows the patient of the consultation', async () => {
    startConsultation()

    await finishConsultation('Presión normal')

    expect(screen.getByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
    expect(screen.getByText('Seguimiento')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Ana Gómez' })).toHaveAttribute('src', 'ana.png')
    expect(screen.getByText('Presión normal')).toBeInTheDocument()
  })

  it('still shows the patient after writing a prescription and choosing the next appointment', async () => {
    startConsultation()
    await finishConsultation()

    await userEvent.click(screen.getByRole('link', { name: /Agregar receta/ }))
    await userEvent.selectOptions(await screen.findByLabelText('Medicamento'), 'Paracetamol')
    await userEvent.selectOptions(screen.getByLabelText('Tratamiento'), 'Dolor')
    for (const field of screen.getAllByRole('textbox')) await userEvent.type(field, 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Revisar receta' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Firmar' }))
    await userEvent.click((await screen.findByText('¡Receta guardada!')).closest('.fixed'))
    expect(await screen.findByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: /Agendar turno/ }))
    await userEvent.click(await screen.findByRole('button', { name: 'Lunes 28 de diciembre' }))
    await userEvent.click(screen.getByRole('button', { name: '9:00 AM' }))
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }))
    await userEvent.click((await screen.findByText('¡Turno agendado!')).closest('.fixed'))
    expect(await screen.findByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
  })

  it('does not show the notes of the previous patient', async () => {
    startConsultation()
    await finishConsultation('Presión normal')
    await saveSummary()

    await userEvent.click(screen.getByRole('link', { name: 'Atender a Luis' }))
    await finishConsultation()

    expect(screen.getByRole('heading', { name: 'Luis Paz' })).toBeInTheDocument()
    expect(screen.queryByText('Presión normal')).not.toBeInTheDocument()
  })

  it('does not mix the notes when jumping from one consultation to another', async () => {
    startConsultation()
    await finishConsultation('Presión normal')
    await saveSummary()
    await userEvent.click(screen.getByRole('link', { name: 'Atender a Luis' }))
    await userEvent.type(await screen.findByRole('textbox'), 'Dolor lumbar')

    await userEvent.click(screen.getByRole('button', { name: 'Ir al principio' }))
    expect(await screen.findByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
    await finishConsultation()

    expect(screen.getByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
    expect(screen.queryByText('Dolor lumbar')).not.toBeInTheDocument()
  })

  it('shows what was dictated', async () => {
    startConsultation()
    await userEvent.click(await screen.findByRole('button', { name: 'Dictar las notas' }))
    act(() => microphone.hear('Presión normal'))
    await userEvent.click(screen.getByRole('button', { name: 'Escuchando... tocá para parar' }))
    await finishConsultation()

    expect(screen.getByText('Presión normal')).toBeInTheDocument()
  })

  it('does not write for the next patient what the microphone heard after leaving', async () => {
    startConsultation()
    await userEvent.click(await screen.findByRole('button', { name: 'Dictar las notas' }))
    await userEvent.click(screen.getByRole('link', { name: 'Ir a la consulta de Luis' }))
    expect(await screen.findByRole('heading', { name: 'Luis Paz' })).toBeInTheDocument()

    act(() => microphone.hear('Sigue siendo de Ana'))

    expect(screen.getByRole('textbox')).toHaveValue('')
  })

  it('is forgotten when the doctor logs out', async () => {
    startConsultation()
    await finishConsultation('Presión normal')
    await saveSummary()
    await userEvent.click(screen.getByRole('link', { name: 'Atender a Luis' }))
    await userEvent.type(await screen.findByRole('textbox'), 'Dolor lumbar')
    await userEvent.click(screen.getByRole('button', { name: 'Volver' }))

    expect(screen.getByRole('status')).toHaveTextContent('Dolor lumbar')

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await userEvent.click(screen.getByRole('link', { name: 'Resumen' }))

    expect(screen.getByRole('heading', { name: 'Turnos' })).toBeInTheDocument()
    expect(screen.queryByText('Resumen de la consulta')).not.toBeInTheDocument()
  })
})
