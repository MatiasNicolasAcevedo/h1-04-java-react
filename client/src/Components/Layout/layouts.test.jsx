import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../../test/renderWithProviders'
import DoctorLayout from './DoctorLayout'
import PatientLayout from './PatientLayout'

// jsdom applies no CSS: the side menu and the bottom bar are both there, and each check looks at the two
const currentSections = () =>
  screen.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)

const renderPage = (Layout, route) =>
  renderWithProviders(
    <Routes>
      <Route path='/' element={<h1>Inicio público</h1>} />
      <Route path='*' element={<Layout><h1>Contenido</h1></Layout>} />
    </Routes>,
    { route }
  )

describe('the frame of the private pages', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'DOCTOR', id: 1 }))
  })

  it.each([
    [DoctorLayout, '/doctorPatient', 'Turnos'],
    [DoctorLayout, '/consultation', 'Turnos'],
    [DoctorLayout, '/patientStudy', 'Pacientes'],
    [DoctorLayout, '/transplantProfile/3', 'Trasplante'],
    [PatientLayout, '/patient', 'Inicio'],
    [PatientLayout, '/treatment-nutrition', 'Tratamiento'],
    [PatientLayout, '/new-turn', 'Turnos'],
  ])('marks the section of the page (%#: %s %s)', (Layout, route, section) => {
    renderPage(Layout, route)

    expect(currentSections()).toEqual([section, section])
  })

  it('goes to the top on a new page, and not when arriving by going back', async () => {
    renderPage(DoctorLayout, '/doctorPatient')
    expect(window.scrollTo).not.toHaveBeenCalled()

    await userEvent.click(screen.getAllByRole('link', { name: 'Pacientes' })[0])

    expect(currentSections()).toEqual(['Pacientes', 'Pacientes'])
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('gives the help of the page, without leaving it', () => {
    renderPage(DoctorLayout, '/consultation')

    screen.getAllByRole('link', { name: /^Ayuda/ }).forEach((help) => {
      expect(help).toHaveAttribute('href', '/manual/doctor#consulta')
      expect(help).toHaveAttribute('target', '_blank')
    })
  })

  it('closes the session', async () => {
    renderPage(DoctorLayout, '/doctorPatient')

    await userEvent.click(screen.getAllByRole('button', { name: 'Cerrar sesión' })[0])

    expect(await screen.findByRole('heading', { name: 'Inicio público' })).toBeInTheDocument()
    expect(localStorage.getItem('authData')).toBeNull()
  })

  it('says who to call in an urgency, without pretending to call', async () => {
    renderPage(PatientLayout, '/patient')

    await userEvent.click(screen.getAllByRole('button', { name: 'Urgencia' })[0])

    expect(screen.getByRole('dialog', { name: '¿Tenés una urgencia?' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Llamar al 107' })).toHaveAttribute('href', 'tel:107')
    expect(screen.queryByText(/Llamando/)).not.toBeInTheDocument()
  })

  it('keeps the keyboard inside the urgency message, and returns it when closing', async () => {
    renderPage(PatientLayout, '/patient')
    const [urgency] = screen.getAllByRole('button', { name: 'Urgencia' })
    await userEvent.click(urgency)

    expect(screen.getByRole('link', { name: 'Llamar al 107' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Llamar al 107' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Cerrar' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(urgency).toHaveFocus()
  })
})
