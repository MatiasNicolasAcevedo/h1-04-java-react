import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { listenForInstallPrompt } from '../../utils/installPrompt'
import Download from './Download'

const announceInstall = (outcome) => {
  const event = new Event('beforeinstallprompt', { cancelable: true })
  event.prompt = vi.fn().mockResolvedValue()
  event.userChoice = Promise.resolve({ outcome })
  act(() => window.dispatchEvent(event))
  return event
}

const installButton = () => screen.queryByRole('button', { name: 'Instalar en este dispositivo' })

describe('install page', () => {
  beforeAll(listenForInstallPrompt)
  beforeEach(() => vi.spyOn(window, 'scrollTo').mockImplementation(() => {}))
  afterEach(() => {
    act(() => window.dispatchEvent(new Event('appinstalled')))
    vi.restoreAllMocks()
  })

  it('explains how to install it on each device, without a button that would do nothing', () => {
    renderWithProviders(<Download />)

    for (const name of ['Android', 'iPhone y iPad', 'Computadora']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
    expect(installButton()).not.toBeInTheDocument()
  })

  it('installs it when the browser allows it, also if it said so before the page opened', async () => {
    const user = userEvent.setup()
    const event = announceInstall('accepted')
    renderWithProviders(<Download />)

    await user.click(installButton())

    expect(event.prompt).toHaveBeenCalledOnce()
    expect(await screen.findByText(/Listo: buscá el corazón/)).toBeInTheDocument()
    expect(installButton()).not.toBeInTheDocument()
  })

  it('does not say that it was installed when the person refuses', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Download />)
    announceInstall('dismissed')

    await user.click(installButton())

    expect(installButton()).not.toBeInTheDocument()
    expect(screen.queryByText(/Listo/)).not.toBeInTheDocument()
  })
})
