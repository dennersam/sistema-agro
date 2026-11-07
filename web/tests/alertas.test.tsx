import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { reiniciarDemo } from '../src/api'
import { salvarPreferencias } from '../src/estado/preferencias'
import { renderizarEm } from './render'

const AGORA = new Date(2026, 10, 10, 9, 0, 0)

beforeEach(() => {
  reiniciarDemo(AGORA)
  salvarPreferencias({ perfil: 'veterinario' })
})

const aba = (nome: RegExp) => screen.getByRole('tab', { name: nome })

describe('tela de alertas', () => {
  it('descartar move o alerta de Abertos para Descartados', async () => {
    renderizarEm('/alertas?tipo=febre')
    const lista = await screen.findByRole('list', { name: 'Lista de alertas' })
    expect(within(lista).getAllByRole('listitem').length).toBe(2)
    expect(aba(/Abertos/)).toHaveTextContent('2')
    expect(aba(/Descartados/)).toHaveTextContent('0')

    await userEvent.click(within(lista).getAllByRole('listitem')[0])
    const detalhe = screen.getByRole('region', { name: 'Detalhe do alerta' })
    await userEvent.click(within(detalhe).getByRole('button', { name: /descartar/i }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar descarte' }))

    expect(await within(screen.getByRole('list', { name: 'Lista de alertas' })).findAllByRole('listitem')).toHaveLength(1)
    expect(aba(/Abertos/)).toHaveTextContent('1')
    expect(aba(/Descartados/)).toHaveTextContent('1')
    await userEvent.click(aba(/Descartados/))
    expect(within(screen.getByRole('list', { name: 'Lista de alertas' })).getAllByRole('listitem')).toHaveLength(1)
  })

  it('cio mostra a janela de inseminação no detalhe', async () => {
    renderizarEm('/alertas?tipo=cio')
    const lista = await screen.findByRole('list', { name: 'Lista de alertas' })
    await userEvent.click(within(lista).getAllByRole('listitem')[0])
    expect(screen.getByText('Janela de inseminação')).toBeInTheDocument()
  })
})
