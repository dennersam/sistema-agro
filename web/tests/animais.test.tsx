import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getAnimais, reiniciarDemo } from '../src/api'
import { salvarPreferencias } from '../src/estado/preferencias'
import { renderizarEm } from './render'

const AGORA = new Date(2026, 10, 10, 9, 0, 0)

beforeEach(() => {
  reiniciarDemo(AGORA)
  salvarPreferencias({ perfil: 'veterinario' })
})

async function idDoBrinco(brinco: string) {
  return (await getAnimais({ busca: brinco, pagina: 1, tamanho: 5 })).itens.find((a) => a.brinco === brinco)!.id
}

describe('lista de animais', () => {
  it('mostra a primeira página com o total', async () => {
    renderizarEm('/animais')
    expect(await screen.findByText(/animais encontrados/)).toBeInTheDocument()
    expect(screen.getAllByTestId('linha-animal').length).toBe(50)
  })

  it('busca sem resultado mostra estado vazio e botão de limpar', async () => {
    renderizarEm('/animais?busca=zzzz')
    expect(await screen.findByText('Nenhum animal encontrado com esses filtros')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(await screen.findAllByTestId('linha-animal')).toHaveLength(50)
  })

  it('filtro por piquete vindo da URL', async () => {
    renderizarEm('/animais?piquete=pq-confinamento')
    const linhas = await screen.findAllByTestId('linha-animal')
    expect(linhas.length).toBeGreaterThan(0)
    for (const l of linhas) expect(l).toHaveTextContent('Terminação')
  })
})

describe('ficha do animal', () => {
  it('id inexistente mostra "Animal não encontrado" com link para a lista', async () => {
    renderizarEm('/animais/xyz')
    expect(await screen.findByText('Animal não encontrado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /voltar para a lista/i })).toHaveAttribute('href', '/animais')
  })

  it('animal com febre mostra o alerta, a recomendação e a linha do tempo', async () => {
    renderizarEm(`/animais/${await idDoBrinco('4521')}`)
    expect(await screen.findByRole('heading', { name: /4521/ })).toBeInTheDocument()
    expect(screen.getAllByText('Febre').length).toBeGreaterThan(0)
    expect(screen.getByText(/Examinar o animal e medir a temperatura retal/)).toBeInTheDocument()
    expect(screen.getByText('Linha do tempo')).toBeInTheDocument()
    expect(screen.getAllByText(/Nascimento/).length).toBeGreaterThan(0)
  })

  it('iniciar tratamento na ficha aparece na linha do tempo', async () => {
    renderizarEm(`/animais/${await idDoBrinco('4521')}`)
    await userEvent.click(await screen.findByRole('button', { name: /iniciar tratamento/i }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar tratamento' }))
    expect(await screen.findByText(/Tratamento iniciado/)).toBeInTheDocument()
    expect(screen.getAllByText('Em tratamento').length).toBeGreaterThan(0)
  })
})
