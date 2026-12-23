// esbuild, which Vite loads, does not run in jsdom
// @vitest-environment node
import config from '../../vite.config'

describe('production build', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('fails and says what is missing without the URL of the API', () => {
    vi.stubEnv('VITE_API_URL', '')

    expect(() => config({ command: 'build', mode: 'production' })).toThrow('VITE_API_URL is missing')
  })

  it('builds with the URL of the API', () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.com')

    expect(() => config({ command: 'build', mode: 'production' })).not.toThrow()
  })
})
