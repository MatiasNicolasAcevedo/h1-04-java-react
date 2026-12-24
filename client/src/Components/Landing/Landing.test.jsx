import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import Landing from './Landing'

describe('landing', () => {
  const scrolledTo = []

  beforeEach(() => {
    scrolledTo.length = 0
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    Element.prototype.scrollIntoView = function () {
      scrolledTo.push(this.id)
    }
  })

  afterEach(() => {
    delete Element.prototype.scrollIntoView
    vi.restoreAllMocks()
  })

  it('offers to log in and to see the demonstration', () => {
    renderWithProviders(<Landing />)

    expect(screen.getByRole('heading', { level: 1, name: 'Justina.io, pensada para vos' })).toBeInTheDocument()
    screen.getAllByRole('link', { name: 'Iniciar sesión' }).forEach((link) => expect(link).toHaveAttribute('href', '/login'))
    expect(screen.getByRole('link', { name: 'Ver la demostración' })).toHaveAttribute('href', '/#demostracion')
  })

  it('has a section for every link of the header that stays on the page', () => {
    const { container } = renderWithProviders(<Landing />)

    const links = within(screen.getByRole('navigation', { name: 'Principal' })).getAllByRole('link')
    const sections = links.map((link) => link.getAttribute('href')).filter((href) => href.startsWith('/#'))
    expect(sections).toHaveLength(4)
    sections.forEach((href) => expect(container.querySelector(href.slice(1)), href).toBeInTheDocument())
  })

  it('opens at the section of the address', () => {
    renderWithProviders(<Landing />, { route: '/#justina' })

    expect(scrolledTo).toEqual(['justina'])
  })

  it('opens the menu, and closes it with Escape or after choosing a section', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Landing />)
    const menu = () => screen.queryByRole('navigation', { name: 'Menú' })
    expect(menu()).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    expect(menu()).toBeInTheDocument()
    await user.tab()
    await user.keyboard('{Escape}')
    expect(menu()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    await user.click(within(menu()).getByRole('link', { name: 'Ley Justina' }))
    expect(menu()).not.toBeInTheDocument()
    expect(scrolledTo.at(-1)).toBe('ley')
  })

  it('loads the player of the video only when asked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Landing />)
    expect(screen.queryByTitle('Demostración de Justina.io')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reproducir el video' }))

    expect(screen.getByTitle('Demostración de Justina.io')).toHaveAttribute('src', expect.stringContaining('youtube-nocookie.com'))
  })
})
