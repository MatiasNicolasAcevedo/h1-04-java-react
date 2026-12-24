import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../test/msw/server'
import { renderWithProviders } from '../../test/renderWithProviders'
import AdminSettings from './AdminSettings'
import CrossTransplant from './CrossTransplant'
import Doctors from './Doctors'
import Patients from './Patients'

const account = (firstName, lastName, documentNumber, rest) => ({
  firstName, lastName, email: `${firstName.toLowerCase()}@example.com`, isActive: true,
  document: { documentType: 'DNI', documentNumber }, ...rest,
})

const patients = [
  { id: 1, financierName: 'OSDE', user: account('Juan', 'Pérez', '11111111') },
  { id: 2, financierName: 'PAMI', user: account('Ana', 'Gómez', '22222222', { isActive: false }) },
]

const doctors = [
  { doctorId: 1, specialties: ['NEPHROLOGY', 'SURGERY'], licenceNumber: 'MN12345', user: account('Carlos', 'Domínguez', '33333333') },
]

const answer = (method, path, respond) => server.use(http[method](`*/v1/api/${path}`, respond))
const failed = () => new HttpResponse(null, { status: 500 })

const cards = () => screen.getAllByRole('listitem').map((item) => item.textContent)

const renderAsAdmin = (ui) => {
  localStorage.setItem('authData', JSON.stringify({ token: 'test-token', role: 'ADMIN', id: 7 }))
  renderWithProviders(ui)
  return userEvent.setup()
}

beforeEach(() => {
  answer('get', 'patients/getAllPatients', () => HttpResponse.json({ patients }))
  answer('get', 'doctors/getAllDoctors', () => HttpResponse.json({ doctors }))
  answer('get', 'financiers/getAllFinanciers', () =>
    HttpResponse.json([{ id: 3, name: 'OSDE', isActive: true }, { id: 4, name: 'Cerrada', isActive: false }])
  )
})

const fillPerson = async (user) => {
  await user.type(await screen.findByLabelText('Nombre'), ' María Luz ')
  await user.type(screen.getByLabelText('Apellido'), 'Núñez')
  await user.selectOptions(screen.getByLabelText('Tipo de documento'), 'Pasaporte')
  await user.type(screen.getByLabelText('Número de documento'), '44444444')
  await user.type(screen.getByLabelText('Correo electrónico'), 'maria@example.com')
  await user.selectOptions(screen.getByLabelText('Obra social'), 'OSDE')
}

const person = {
  firstName: 'María Luz', lastName: 'Núñez', documentType: 'PASSPORT', documentNumber: '44444444',
  email: 'maria@example.com', phone: null, idFinancier: 3,
}

describe('patients of the admin', () => {
  it('lists them by name with their data, and says which accounts are off', async () => {
    renderAsAdmin(<Patients />)

    await screen.findByText('Juan Pérez')
    expect(cards()).toEqual([
      expect.stringMatching(/^Ana Gómez.*DNI 22222222.*ana@example\.com.*PAMI.*Cuenta desactivada$/),
      expect.stringMatching(/^Juan Pérez.*DNI 11111111.*juan@example\.com.*OSDE$/),
    ])
  })

  it('finds them by name without accents, by document or by email', async () => {
    const user = renderAsAdmin(<Patients />)
    const search = await screen.findByLabelText('Buscar paciente por nombre, documento o correo')

    await user.type(search, 'gomez')
    expect(cards()).toEqual([expect.stringContaining('Ana Gómez')])

    await user.clear(search)
    await user.type(search, '1111')
    expect(cards()).toEqual([expect.stringContaining('Juan Pérez')])

    await user.clear(search)
    await user.type(search, 'ana@')
    expect(cards()).toEqual([expect.stringContaining('Ana Gómez')])

    await user.type(search, '9')
    expect(screen.getByText('No encontramos a nadie con esos datos.')).toBeInTheDocument()
  })

  it('does not say there are none when they could not be loaded, and tries again', async () => {
    answer('get', 'patients/getAllPatients', failed)
    const user = renderAsAdmin(<Patients />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los pacientes')
    expect(screen.queryByText('Todavía no hay pacientes.')).not.toBeInTheDocument()

    answer('get', 'patients/getAllPatients', () => HttpResponse.json({ patients: [] }))
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Todavía no hay pacientes.')).toBeInTheDocument()
  })

  it('saves a new one, with the chosen financier, and shows it in the list', async () => {
    const all = [...patients]
    let sent
    answer('get', 'patients/getAllPatients', () => HttpResponse.json({ patients: all }))
    answer('post', 'patients/create', async ({ request }) => {
      sent = await request.json()
      all.push({ id: 3, financierName: 'OSDE', user: account('María Luz', 'Núñez', '44444444') })
      return HttpResponse.json({ message: 'ok' }, { status: 201 })
    })
    const user = renderAsAdmin(<Patients />)

    await user.click(screen.getByRole('button', { name: 'Agregar paciente' }))
    await fillPerson(user)
    expect(screen.queryByRole('option', { name: 'Cerrada' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('María Luz Núñez ya tiene su cuenta')
    expect(await screen.findByText('María Luz Núñez')).toBeInTheDocument()
    expect(sent).toEqual(person)
  })

  it('says what is missing and does not send it', async () => {
    let requests = 0
    answer('post', 'patients/create', () => {
      requests++
      return HttpResponse.json({}, { status: 201 })
    })
    const user = renderAsAdmin(<Patients />)

    await user.click(screen.getByRole('button', { name: 'Agregar paciente' }))
    await user.type(await screen.findByLabelText('Número de documento'), '12.345.678')
    await user.type(screen.getByLabelText('Teléfono (opcional)'), 'no tiene')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    for (const message of [
      'Escribí el nombre.', 'Escribí el apellido.', 'Elegí el tipo de documento.', 'Escribí los 8 números, sin puntos.',
      'Escribí un correo válido, como nombre@dominio.com.', 'Escribí solo números, con un + adelante si hace falta.', 'Elegí la obra social.',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument()
    }
    expect(requests).toBe(0)
  })

  it.each([
    ['the email is repeated', () => HttpResponse.json({ message: 'Email already exists.' }, { status: 400 }), 'Ya hay una cuenta con este correo.'],
    ['the API rejects it', () => HttpResponse.json({ message: 'could not execute statement' }, { status: 400 }), /^No se guardó\. Revisá los datos/],
    ['the server fails', failed, /ya estén en otra cuenta, también de otro rol\. Si no es eso, probá de nuevo/],
    ['the connection is cut', () => HttpResponse.error(), /puede que se haya guardado/],
  ])('keeps what was written and says what happened when %s', async (_case, respond, message) => {
    answer('post', 'patients/create', respond)
    const user = renderAsAdmin(<Patients />)
    await user.click(screen.getByRole('button', { name: 'Agregar paciente' }))
    await fillPerson(user)

    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText('Apellido')).toHaveValue('Núñez')
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled()
  })

  it('asks to try again when the financiers could not be loaded', async () => {
    answer('get', 'financiers/getAllFinanciers', failed)
    const user = renderAsAdmin(<Patients />)
    await user.click(screen.getByRole('button', { name: 'Agregar paciente' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar las obras sociales')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(await screen.findByText('Juan Pérez')).toBeInTheDocument()
  })
})

describe('doctors of the admin', () => {
  it('lists them with their specialties in Spanish and their licence', async () => {
    renderAsAdmin(<Doctors />)

    await screen.findByText('Carlos Domínguez')
    expect(cards()).toEqual([expect.stringMatching(/Nefrología, Cirugía.*Matrícula MN12345.*DNI 33333333.*carlos@example\.com/)])
  })

  it('saves a new one with the specialty, the licence and the days', async () => {
    let sent
    answer('post', 'doctors/create', async ({ request }) => {
      sent = await request.json()
      return HttpResponse.json({ message: 'ok' }, { status: 201 })
    })
    const user = renderAsAdmin(<Doctors />)
    await user.click(screen.getByRole('button', { name: 'Agregar médico' }))
    await fillPerson(user)

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(screen.getByText('Elegí la especialidad.')).toBeInTheDocument()
    expect(screen.getByText('Escribí entre 5 y 8 letras o números, sin espacios.')).toBeInTheDocument()
    expect(screen.getByText('Elegí al menos un día.')).toBeInTheDocument()
    expect(sent).toBeUndefined()

    await user.selectOptions(screen.getByLabelText('Especialidad'), 'Nefrología')
    await user.type(screen.getByLabelText('Matrícula'), 'MN54321')
    const days = within(screen.getByRole('group', { name: 'Días de atención' }))
    await user.click(days.getByLabelText('Lunes'))
    await user.click(days.getByLabelText('Martes'))
    await user.click(days.getByLabelText('Jueves'))
    await user.click(days.getByLabelText('Martes'))
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() =>
      expect(sent).toEqual({ ...person, specialties: ['NEPHROLOGY'], licenceNumber: 'MN54321', workdays: ['MONDAY', 'THURSDAY'] })
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('María Luz Núñez ya tiene su cuenta')
  })
})

describe('other pages of the admin', () => {
  it('shows the account of who is using the app', async () => {
    answer('get', 'users/getUserById/7', () => HttpResponse.json({ user: account('Laura', 'Admin', '55555555') }))

    renderAsAdmin(<AdminSettings />)

    expect(await screen.findByRole('heading', { name: 'Laura Admin' })).toBeInTheDocument()
    expect(screen.getByText('laura@example.com')).toBeInTheDocument()
  })

  it('offers the documents of the cross transplant, and does not pretend to send them', () => {
    renderAsAdmin(<CrossTransplant />)

    expect(screen.getAllByRole('link')).toHaveLength(3)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByText(/próximamente/i)).not.toBeInTheDocument()
  })
})
