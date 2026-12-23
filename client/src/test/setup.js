import '@testing-library/jest-dom/vitest'
import { server } from './msw/server'

// The real one downloads its icons and updates them on a timer that can outlive the test,
// which makes Vitest exit with an error even when every test passes
vi.mock('@iconify/react', () => ({ Icon: () => null }))

// A request without a handler gets a network error instead of reaching a real server
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
  server.resetHandlers()
  // Missing in the tests that run in the node environment
  globalThis.localStorage?.clear()
})

afterAll(() => server.close())
