import { http, HttpResponse } from 'msw'

// Default, successful responses with the same shape as the API.
// A test that needs another answer overrides one with server.use(...).
export const handlers = [
  http.post('*/v1/api/auth/login', () =>
    HttpResponse.json({
      message: 'Welcome to Justina.io',
      data: { token: 'test-token', role: 'DOCTOR', id: 1 },
    })
  ),

  http.get('*/v1/api/doctors/getAllDoctors', () => HttpResponse.json({ doctors: [] })),

  // @iconify/react downloads its icons at runtime: answer that none exists
  http.get('https://api.iconify.design/:file', ({ params, request }) =>
    HttpResponse.json({
      prefix: params.file.replace('.json', ''),
      icons: {},
      not_found: new URL(request.url).searchParams.get('icons')?.split(',') ?? [],
    })
  ),
]
