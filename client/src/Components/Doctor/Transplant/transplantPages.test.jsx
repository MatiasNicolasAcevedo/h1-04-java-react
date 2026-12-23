import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../../../test/renderWithProviders'
import TransplantHome from './TransplantHome'
import TransplantMedicalData from './TransplantMedicalData'
import TransplantProfile from './TransplantProfile'
import TransplantSearch from './TransplantSearch'

const renderPage = (route) =>
  renderWithProviders(
    <Routes>
      <Route path='/transplantHome' element={<TransplantHome />} />
      <Route path='/transplantProfile/:id' element={<TransplantProfile />} />
      <Route path='/transplantMedicalData/:id' element={<TransplantMedicalData />} />
      <Route path='/transplantSearch/:id' element={<TransplantSearch />} />
    </Routes>,
    { route }
  )

const click = (role, name) => userEvent.click(screen.getByRole(role, { name }))

describe('cross transplant', () => {
  it.each(['/transplantHome', '/transplantProfile/0', '/transplantMedicalData/0', '/transplantSearch/0'])(
    'says in %s that the data is an example',
    (route) => {
      renderPage(route)

      expect(screen.getByText(/Datos de ejemplo/)).toBeInTheDocument()
    }
  )

  it('goes from the list to the donors of a patient', async () => {
    renderPage('/transplantHome')

    await click('link', /Ana Martínez/)
    await click('link', 'Búsqueda de compatibilidad')

    expect(screen.getByRole('heading', { name: 'Búsqueda de donantes' })).toBeInTheDocument()
    expect(screen.getByText('Ana Martínez')).toBeInTheDocument()
  })

  it.each(['/transplantProfile/999', '/transplantMedicalData/999', '/transplantSearch/999'])(
    'goes back to the list from %s, which does not exist',
    (route) => {
      renderPage(route)

      expect(screen.getByRole('heading', { name: 'Trasplante cruzado' })).toBeInTheDocument()
    }
  )

  it('filters the donors by blood, organ and age', async () => {
    renderPage('/transplantSearch/0') // O+, needs a kidney
    expect(screen.getByText('Juan Pérez')).toBeInTheDocument() // O-
    expect(screen.queryByText('Marta Gómez')).not.toBeInTheDocument() // A+

    await click('button', 'Grupo sanguíneo')
    expect(screen.getByText('Marta Gómez')).toBeInTheDocument()

    await click('button', 'Órgano')
    expect(screen.queryByText('Marta Gómez')).not.toBeInTheDocument() // liver
    expect(screen.getByText('Javier Gómez')).toBeInTheDocument() // 60 years old

    await click('button', 'Edad')
    for (const age of [100, 90, 80, 70, 60]) await click('button', `Bajar la edad: hasta ${age} años`)
    expect(screen.queryByText('Javier Gómez')).not.toBeInTheDocument()
    expect(screen.getByText('Juan Pérez')).toBeInTheDocument() // 50
  })
})
