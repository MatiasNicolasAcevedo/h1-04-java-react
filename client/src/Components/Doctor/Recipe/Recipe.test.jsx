import { useContext, useEffect } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'
import DoctorContext, { DoctorProvider } from '../../../context/DoctorContext'
import { server } from '../../../test/msw/server'
import Recipe from './Recipe'
import RecipeRegister from './RecipeRegister'

const RecipeForAna = () => {
  const { consultationPatient, setConsultationPatient } = useContext(DoctorContext)
  useEffect(() => setConsultationPatient({ id: 7, name: 'Ana Gómez' }), [setConsultationPatient])
  return consultationPatient && <Recipe />
}

// Like the buttons of the browser
const History = () => {
  const navigate = useNavigate()
  return (
    <>
      <button onClick={() => navigate(-1)}>Atrás</button>
      <button onClick={() => navigate(1)}>Adelante</button>
    </>
  )
}

const renderApp = () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 3 }))
  render(
    <DoctorProvider>
      <BrowserRouter>
        <History />
        <Routes>
          <Route path='/doctorPatient' element={<h1>Turnos</h1>} />
          <Route path='/query-completion' element={<h1>Resumen</h1>} />
          <Route path='/doctorRecipe' element={<RecipeForAna />} />
          <Route path='/doctorRecipeRegister' element={<RecipeRegister />} />
        </Routes>
      </BrowserRouter>
    </DoctorProvider>
  )
}

const renderAt = (path) => {
  window.history.pushState(null, '', path)
  renderApp()
}
// The history of the browser stays, what the app had in memory does not
const reload = () => {
  cleanup()
  renderApp()
}

const treatments = [
  {
    id: 20,
    treatmentName: 'Hipertensión',
    active: true,
    medicalPrescriptions: [
      { id: 1, active: true, medication: { medicationName: 'Losartán' }, doseSize: '50mg', doseFrequency: 'Una vez al día' },
      { id: 2, active: false, medication: { medicationName: 'Enalapril' }, doseSize: '5mg', doseFrequency: 'Una vez al día' },
    ],
  },
  { id: 21, treatmentName: 'Uno terminado', active: false, medicalPrescriptions: [] },
]

let requests

// Records every request that saves something, and answers like the API
const saves = (name, status, body) =>
  async ({ request, params }) => {
    requests.push([name, params.id, await request.json()].filter((part) => part !== undefined))
    return HttpResponse.json(body, { status })
  }
const createPrescription = '*/v1/api/medical-prescriptions/createMedicalPrescription'
const createTreatment = '*/v1/api/treatments/addTreatmentToPatient'
const linkPrescription = '*/v1/api/treatments/addMedicalPrescription/:id'

const fillIn = async (fields) => {
  for (const [label, value] of Object.entries(fields)) {
    const field = await screen.findByLabelText(label)
    if (field.tagName === 'SELECT') await userEvent.selectOptions(field, value)
    else await userEvent.type(field, value)
  }
}
const prescription = {
  Medicamento: 'Paracetamol',
  Dosis: '500\u00a0mg', // the space that a pasted text usually has
  Frecuencia: 'Cada 8 horas',
  Duración: '7 días',
  'Indicaciones extras (opcional)': 'Con las comidas',
}
const savedPrescription = {
  medicationId: 5,
  doseSize: '500 mg',
  doseFrequency: 'Cada 8 horas',
  indications: 'Duración: 7 días. Con las comidas',
}
const review = () => userEvent.click(screen.getByRole('button', { name: 'Revisar receta' }))
const sign = async () => userEvent.click(await screen.findByRole('button', { name: 'Firmar' }))

describe('prescription written by the doctor', () => {
  beforeEach(() => {
    sessionStorage.clear()
    requests = []
    server.use(
      http.get('*/v1/api/medications/getAllMedications', () =>
        HttpResponse.json([
          { medicationId: 5, medicationName: 'Paracetamol', active: true },
          { medicationId: 6, medicationName: 'Discontinuado', active: false },
        ])
      ),
      http.get('*/v1/api/patients/getPatientById/7', () => HttpResponse.json({ patient: { treatments } })),
      http.post(createPrescription, saves('prescription', 201, { id: 90 })),
      http.post(createTreatment, saves('treatment', 201, { treatment: { id: 30 } })),
      http.put(linkPrescription, saves('link', 200, { treatment: {} }))
    )
  })

  it('is saved in the chosen treatment of the patient', async () => {
    renderAt('/doctorRecipe')
    await fillIn({ ...prescription, Tratamiento: 'Hipertensión' })
    await review()
    expect(await screen.findByText('Ana Gómez')).toBeInTheDocument()
    expect(requests).toEqual([])

    await sign()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests).toEqual([
      ['prescription', savedPrescription],
      ['link', '20', { medicalPrescriptionId: 90 }],
    ])
    await userEvent.click(screen.getByText('¡Receta guardada!').closest('.fixed'))
    expect(await screen.findByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
  })

  it('can start a new treatment for the patient', async () => {
    renderAt('/doctorRecipe')
    await fillIn({
      ...prescription,
      Tratamiento: 'Nuevo tratamiento',
      'Nombre del tratamiento': 'Dolor lumbar',
      'Indicaciones del tratamiento': 'Reposo',
    })
    await review()
    await sign()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests).toEqual([
      ['prescription', savedPrescription],
      ['treatment', { patientId: 7, treatmentName: 'Dolor lumbar', indications: 'Reposo' }],
      ['link', '30', { medicalPrescriptionId: 90 }],
    ])
  })

  it('does not say it was saved when it was not, and a retry does not create anything twice', async () => {
    server.use(
      http.post(createTreatment, saves('treatment', 500, {}), { once: true }),
      http.put(linkPrescription, saves('link', 500, {}), { once: true })
    )
    renderAt('/doctorRecipe')
    await fillIn({
      ...prescription,
      Tratamiento: 'Nuevo tratamiento',
      'Nombre del tratamiento': 'Dolor lumbar',
      'Indicaciones del tratamiento': 'Reposo',
    })
    await review()

    for (const failure of ['treatment', 'link']) {
      await sign()
      expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos guardar la receta')
      expect(screen.queryByText('¡Receta guardada!')).not.toBeInTheDocument()
      expect(requests.at(-1)[0]).toBe(failure)
    }
    await sign()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests.map(([name]) => name)).toEqual(['prescription', 'treatment', 'treatment', 'link', 'link'])
  })

  const newTreatment = {
    ...prescription,
    Tratamiento: 'Nuevo tratamiento',
    'Nombre del tratamiento': 'Dolor lumbar',
    'Indicaciones del tratamiento': 'Reposo',
  }
  const press = (name) => userEvent.click(screen.getByRole('button', { name }))

  it('is saved once when Firmar is clicked twice', async () => {
    renderAt('/doctorRecipe')
    await fillIn({ ...prescription, Tratamiento: 'Hipertensión' })
    await review()
    await userEvent.dblClick(await screen.findByRole('button', { name: 'Firmar' }))

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests).toHaveLength(2)
  })

  it('cannot be signed again after saving it and reloading the page', async () => {
    renderAt('/doctorRecipe')
    await fillIn(newTreatment)
    await review()
    await sign()
    await screen.findByText('¡Receta guardada!')

    reload()

    expect(await screen.findByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
    expect(requests).toHaveLength(3)
  })

  it('cannot be signed again after saving it and going back and forward', async () => {
    renderAt('/doctorRecipe')
    await fillIn(newTreatment)
    await review()
    await sign()
    await screen.findByText('¡Receta guardada!')

    await press('Atrás')
    expect(await screen.findByLabelText('Medicamento')).toBeInTheDocument()
    await press('Adelante')

    expect(await screen.findByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
  })

  it('goes on where it failed when it is signed after reloading the page', async () => {
    server.use(http.put(linkPrescription, saves('link', 500, {}), { once: true }))
    renderAt('/doctorRecipe')
    await fillIn(newTreatment)
    await review()
    await sign()
    await screen.findByRole('alert')

    reload()
    await sign()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests.map(([name]) => name)).toEqual(['prescription', 'treatment', 'link', 'link'])
  })

  it('is saved once when it is left while saving and signed again', async () => {
    let answer
    const pending = new Promise((resolve) => { answer = resolve })
    const save = saves('prescription', 201, { id: 90 })
    server.use(http.post(createPrescription, async (info) => { await pending; return save(info) }))
    renderAt('/doctorRecipe')
    await fillIn(newTreatment)
    await review()
    await sign()
    expect(screen.getByText('Guardando la receta')).toBeInTheDocument()

    await press('Atrás')
    await screen.findByLabelText('Medicamento')
    await press('Adelante')
    await sign()
    answer()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests.map(([name]) => name)).toEqual(['prescription', 'treatment', 'link'])
  })

  it('counts as saved when an earlier try had linked it', async () => {
    server.use(
      http.put(linkPrescription, () => HttpResponse.json({ message: 'Already assigned' }, { status: 409 }))
    )
    renderAt('/doctorRecipe')
    await fillIn({ ...prescription, Tratamiento: 'Hipertensión' })
    await review()
    await sign()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
  })

  it('does not need extra indications', async () => {
    renderAt('/doctorRecipe')
    await fillIn({ Medicamento: 'Paracetamol', Dosis: '500 mg', Frecuencia: 'Cada 8 horas', Duración: '7 días', Tratamiento: 'Hipertensión' })
    await review()
    await sign()

    expect(await screen.findByText('¡Receta guardada!')).toBeInTheDocument()
    expect(requests).toContainEqual(['prescription', { ...savedPrescription, indications: 'Duración: 7 días.' }])
  })

  it('offers only active medications and treatments, and shows what the treatment already has', async () => {
    renderAt('/doctorRecipe')
    await fillIn({ Tratamiento: 'Hipertensión' })

    expect(screen.getByText('Losartán, 50mg, Una vez al día')).toBeInTheDocument()
    expect(screen.queryByText(/Enalapril/)).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Discontinuado' })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Uno terminado' })).not.toBeInTheDocument()
  })

  it('asks to fix what the API would reject', async () => {
    renderAt('/doctorRecipe')
    await screen.findByLabelText('Medicamento')
    await review()
    expect(screen.getAllByText('Este campo es obligatorio')).toHaveLength(5)

    await fillIn({ ...newTreatment, Dosis: '500mg <1>', Frecuencia: '1 & 2', 'Nombre del tratamiento': '<Dolor>' })
    await userEvent.click(screen.getByLabelText('Indicaciones extras (opcional)'))
    await userEvent.paste('a'.repeat(255))
    await review()

    expect(screen.getAllByText(/Usá solo letras/)).toHaveLength(3)
    expect(screen.getByText(/no pueden superar los 255 caracteres en total/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Firmar' })).not.toBeInTheDocument()
  })

  it('warns when the options cannot be loaded, and can retry', async () => {
    server.use(http.get('*/v1/api/medications/getAllMedications', () => HttpResponse.error(), { once: true }))
    renderAt('/doctorRecipe')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los medicamentos')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByLabelText('Medicamento')).toBeInTheDocument()
  })

  it('cannot be signed without having written one', async () => {
    renderAt('/doctorRecipeRegister')

    expect(await screen.findByRole('heading', { name: 'Turnos' })).toBeInTheDocument()
  })
})
