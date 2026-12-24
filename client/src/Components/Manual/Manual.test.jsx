import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '../../test/renderWithProviders'
import routers from '../../Router/Routers.jsx?raw'
import Manual from './Manual'
import { basics, guides, helpFor } from './content'
import { toMarkdown } from './content/toMarkdown'

const chapters = [...basics, ...guides.flatMap((guide) => guide.chapters)]
const images = `${import.meta.dirname}/../../../public/manual-images`

const renderManual = (route) =>
  renderWithProviders(
    <Routes>
      <Route path='/manual/:guide?' element={<Manual />} />
      <Route path='/login' element={<h1>Iniciar sesión</h1>} />
    </Routes>,
    { route }
  )

describe('the user manual', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    Element.prototype.scrollIntoView = vi.fn()
  })
  afterEach(() => {
    delete Element.prototype.scrollIntoView
  })

  it('can be read without an account, and leads to the guide of each role', async () => {
    renderManual('/manual')
    expect(screen.getByRole('heading', { level: 1, name: 'Manual de Justina.io' })).toBeInTheDocument()

    const parts = () => within(screen.getByRole('navigation', { name: 'Partes del manual' }))
    await userEvent.click(parts().getByRole('link', { name: 'Paciente' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Paciente' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Pedir un turno' })).toBeInTheDocument()
    expect(parts().getByRole('link', { name: 'Paciente' })).toHaveAttribute('aria-current', 'page')
  })

  it('opens at the chapter of the address', () => {
    renderManual('/manual/doctor#receta')

    const [chapter] = Element.prototype.scrollIntoView.mock.contexts
    expect(chapter).toBe(screen.getByRole('region', { name: 'Hacer una receta' }))
  })

  it('says that a guide does not exist', () => {
    renderManual('/manual/enfermero')

    expect(screen.getByRole('heading', { name: 'No encontramos esta página' })).toBeInTheDocument()
  })

  it.each([
    ['DOCTOR', '/consultation', '/manual/doctor#consulta'],
    ['PATIENT', '/new-turn', '/manual/paciente#pedir-un-turno'],
    ['ADMIN', '/unknown', '/manual/administrador'],
    [undefined, '/patient', '/manual'],
  ])('gives the help of %s in %s', (role, pathname, help) => {
    expect(helpFor(role, pathname)).toBe(help)
  })

  it.each(guides.map((guide) => [guide.name, guide]))('explains every page of the app: %s', (_name, { role, chapters }) => {
    const pages = [...routers.matchAll(/path='([^']+)'\s+element=\{\s*<PrivateRoute role='(\w+)'/g)]
      .filter(([, , pageRole]) => pageRole === role)
      .map(([, path]) => path.replace(/\/:.*/, ''))

    expect(pages.length).toBeGreaterThan(0)
    expect(chapters.flatMap(({ screens = [] }) => screens).sort()).toEqual(pages.sort())
  })

  it('has the screenshots of every chapter, and no other', () => {
    const expected = chapters.flatMap(({ shot }) => (shot ? [`${shot.name}-desktop.webp`, `${shot.name}-mobile.webp`] : []))

    expect(readdirSync(images).sort()).toEqual(expected.sort())
  })

  // If it fails: npm run manual:docs
  it('is the same in docs/MANUAL.md', () => {
    const file = `${import.meta.dirname}/../../../../docs/MANUAL.md`

    expect(existsSync(file)).toBe(true)
    expect(readFileSync(file, 'utf8')).toBe(toMarkdown())
  })
})
