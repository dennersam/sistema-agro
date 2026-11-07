import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { reiniciarDemo } from '../src/api'
import { salvarPreferencias } from '../src/estado/preferencias'
import { renderizarEm } from './render'

const AGORA = new Date(2026, 10, 10, 9, 0, 0)

beforeEach(() => {
  reiniciarDemo(AGORA)
  salvarPreferencias({ perfil: 'dono' })
})

describe('dispositivos', () => {
  it('filtro "só com problema" mostra o Gateway Pasto Norte fora do ar', async () => {
    renderizarEm('/dispositivos')
    await screen.findByRole('heading', { name: 'Dispositivos' })
    await userEvent.click(screen.getByRole('checkbox', { name: /só com problema/i }))
    const linhas = screen.getAllByTestId('linha-gateway')
    expect(linhas).toHaveLength(1)
    expect(linhas[0]).toHaveTextContent('Gateway Pasto Norte')
    expect(within(linhas[0]).getByText('Fora do ar')).toBeInTheDocument()
  })
})

describe('outras telas', () => {
  it('reprodução mostra os cios ativos com janela de inseminação', async () => {
    renderizarEm('/reproducao')
    expect(await screen.findByText('Cios ativos')).toBeInTheDocument()
    expect(screen.getAllByText(/Inseminar entre/).length).toBe(4)
  })

  it('sanidade mostra tarefas de hoje e permite concluir', async () => {
    renderizarEm('/sanidade')
    const hoje = await screen.findAllByTestId('tarefa-hoje')
    const antes = hoje.length
    await userEvent.click(within(hoje[0]).getByRole('button', { name: /concluir/i }))
    expect(screen.getAllByTestId('tarefa-hoje').length).toBe(antes - 1)
  })

  it('mapa mostra os piquetes e o gateway fora do ar', async () => {
    renderizarEm('/mapa')
    expect(await screen.findByText('Confinamento')).toBeInTheDocument()
    expect(screen.getAllByText(/Gateway Pasto Norte/).length).toBeGreaterThan(0)
  })
})
