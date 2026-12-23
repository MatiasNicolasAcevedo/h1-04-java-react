import { useContext } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import DoctorContext, { DoctorProvider } from '../../context/DoctorContext'
import { server } from '../../test/msw/server'
import Calendar from './Calendar/Calendar'
import Consultation from './Consultation/Consultation'
import QueryCompletion from './QueryCompletion/QueryCompletion'
import Recipe from './Recipe/Recipe'
import RecipeRegister from './Recipe/RecipeRegister'

// The notes can only be written in a browser that recognizes speech, and it is checked when the page is imported
vi.hoisted(() => {
  window.webkitSpeechRecognition = class {
    start() {}
    stop() {}
  }
})

const ana = { id: 7, name: 'Ana Gómez', description: 'FOLLOW_UP', image: 'ana.png' }
const luis = { id: 8, name: 'Luis Paz', description: 'SURGERY', image: 'luis.png' }

const Appointments = () => {
  const { logout } = useContext(DoctorContext)
  return (
    <>
      <h1>Turnos</h1>
      <Link to='/consultation' state={{ patient: luis }}>Atender a Luis</Link>
      <Link to='/query-completion'>Resumen</Link>
      <button onClick={logout}>Salir</button>
    </>
  )
}

const startConsultation = () => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  render(
    <DoctorProvider>
      <MemoryRouter initialEntries={[{ pathname: '/consultation', state: { patient: ana } }]}>
        <Routes>
          <Route path='/doctorPatient' element={<Appointments />} />
          <Route path='/consultation' element={<Consultation />} />
          <Route path='/query-completion' element={<QueryCompletion />} />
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
  await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  // The message closes by clicking outside of it
  await userEvent.click(screen.getByText('Listo!').closest('.fixed'))
  expect(await screen.findByRole('heading', { name: 'Turnos' })).toBeInTheDocument()
}

describe('summary of a consultation', () => {
  beforeEach(() => {
    server.use(http.get('*/v1/api/doctors/getAllDoctors', () => HttpResponse.json({ doctors: [] })))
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
    for (const field of screen.getAllByRole('textbox')) await userEvent.type(field, 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Firmar' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Firmar' }))
    await userEvent.click(screen.getByText('Receta agregada').closest('.fixed'))
    expect(await screen.findByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: /Agendar turno/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }))
    expect(await screen.findByRole('heading', { name: 'Ana Gómez' })).toBeInTheDocument()
  })

  it('does not show the notes of the previous patient', async () => {
    startConsultation()
    await finishConsultation('Presión normal')
    await closeSummary()

    await userEvent.click(screen.getByRole('link', { name: 'Atender a Luis' }))
    await finishConsultation()

    expect(screen.getByRole('heading', { name: 'Luis Paz' })).toBeInTheDocument()
    expect(screen.queryByText('Presión normal')).not.toBeInTheDocument()
  })

  it('is forgotten when the doctor logs out', async () => {
    startConsultation()
    await finishConsultation('Presión normal')
    await closeSummary()

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))
    await userEvent.click(screen.getByRole('link', { name: 'Resumen' }))

    expect(screen.getByRole('heading', { name: 'Turnos' })).toBeInTheDocument()
    expect(screen.queryByText('Resumen de la consulta')).not.toBeInTheDocument()
  })
})
