import { Suspense, lazy } from 'react'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PageErrorBoundary from './PageErrorBoundary'

const renderPage = (load) => {
  const Page = lazy(load)
  render(
    <PageErrorBoundary>
      <Suspense fallback='Cargando'>
        <Page />
      </Suspense>
    </PageErrorBoundary>
  )
}

describe('PageErrorBoundary', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows the page when it downloads', async () => {
    renderPage(async () => ({ default: () => <h1>Página</h1> }))

    expect(await screen.findByRole('heading', { name: 'Página' })).toBeInTheDocument()
  })

  it('offers to try again when the page cannot be downloaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}) // React reports the error too
    renderPage(() => Promise.reject(new Error('Failed to fetch dynamically imported module')))

    expect(await screen.findByRole('button', { name: 'Volver a intentar' })).toBeInTheDocument()
  })
})
