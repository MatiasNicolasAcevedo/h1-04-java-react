import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SuccesModal from './SucessModal'

const renderModal = (props) => {
  const onClose = vi.fn()
  const confirm = vi.fn()
  render(<SuccesModal show title='Turno agendado' text='Lunes a las 9' onClose={onClose} confirm={confirm} {...props} />)
  return { onClose, confirm }
}

describe('the message over the page', () => {
  it('says what happened and closes with «Aceptar»', async () => {
    const { onClose } = renderModal()

    expect(screen.getByRole('dialog', { name: 'Turno agendado' })).toHaveAccessibleDescription('Lunes a las 9')
    await userEvent.click(screen.getByRole('button', { name: 'Aceptar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('asks before doing something', async () => {
    const { onClose, confirm } = renderModal({ viewButtons: true })

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('cannot be closed while it waits', async () => {
    const { onClose } = renderModal({ busy: true })

    await userEvent.keyboard('{Escape}')

    expect(onClose).not.toHaveBeenCalled()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
