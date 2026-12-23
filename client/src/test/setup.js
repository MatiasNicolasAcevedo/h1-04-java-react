import '@testing-library/jest-dom/vitest'
import { server } from './msw/server'

// A request without a handler gets a network error instead of reaching a real server
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
  server.resetHandlers()
  // Missing in the tests that run in the node environment
  globalThis.localStorage?.clear()
})

afterAll(() => server.close())
