import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { reiniciarDemo } from '../src/api'
import { salvarPreferencias } from '../src/estado/preferencias'
import { TIPOS_ITEM_DIA } from '../src/domain/tipos'
import { renderizarEm } from './render'

const AGORA = new Date(2026, 10, 10, 9, 0, 0)

beforeEach(() => reiniciarDemo(AGORA))

describe('inicial do veterinário', () => {
  it('com todos os tipos desligados mostra mensagem e atalho para configurar', async () => {
    salvarPreferencias({ perfil: 'veterinario', listaVet: { tiposAtivos: [], gravidadeMinima: 'baixa' } })
    renderizarEm('/inicio')
    expect(await screen.findByText('Nada para mostrar com a configuração atual')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /configurar minha lista/i }).length).toBeGreaterThan(0)
  })

  it('mostra a vaca com febre no topo e permite esconder as vacinas', async () => {
    salvarPreferencias({ perfil: 'veterinario', listaVet: { tiposAtivos: [...TIPOS_ITEM_DIA], gravidadeMinima: 'baixa' } })
    renderizarEm('/inicio')
    const itens = await screen.findAllByTestId('item-dia')
    expect(itens[0]).toHaveTextContent('Alta')
    expect(screen.getByText('Gateway Pasto Norte')).toBeInTheDocument()
    expect(screen.getByText(/Vaca 4521/)).toBeInTheDocument()
    expect(screen.getAllByText(/brucelose/i).length).toBeGreaterThan(0)

    await userEvent.click(screen.getAllByRole('button', { name: /configurar minha lista/i })[0])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Vacina' }))
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(screen.queryAllByText(/brucelose/i).length).toBe(0)
  })
})

describe('inicial do dono', () => {
  it('mostra os indicadores da fazenda', async () => {
    salvarPreferencias({ perfil: 'dono' })
    renderizarEm('/inicio')
    expect(await screen.findByText('Animais no rebanho')).toBeInTheDocument()
    expect(screen.getByText('Taxa de prenhez')).toBeInTheDocument()
    expect(screen.getByText('Sensores online')).toBeInTheDocument()
  })
})
