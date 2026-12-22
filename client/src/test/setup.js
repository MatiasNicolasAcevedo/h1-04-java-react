import '@testing-library/jest-dom/vitest'
import { server } from './msw/server'

// A request without a handler fails instead of reaching a real server
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
  server.resetHandlers()
  localStorage.clear()
})

afterAll(() => server.close())
