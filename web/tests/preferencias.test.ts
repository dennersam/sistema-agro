import { describe, expect, it, vi } from 'vitest'
import { lerPreferencias, salvarPreferencias } from '../src/estado/preferencias'
import { BLOCOS_INICIO_DONO, TIPOS_ITEM_DIA } from '../src/domain/tipos'

const PADRAO = {
  perfil: null,
  tema: 'claro',
  listaVet: { tiposAtivos: TIPOS_ITEM_DIA, gravidadeMinima: 'baixa' },
  inicioDono: { blocosVisiveis: BLOCOS_INICIO_DONO },
}

describe('preferências', () => {
  it('sem nada salvo, devolve o padrão', () => {
    expect(lerPreferencias()).toEqual(PADRAO)
  })

  it('se o localStorage lançar erro, devolve o padrão sem exceção', () => {
    const espiao = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    expect(lerPreferencias()).toEqual(PADRAO)
    espiao.mockRestore()
  })

  it('com JSON corrompido, devolve o padrão', () => {
    localStorage.setItem('sistema-agro:preferencias', '{quebrado')
    expect(lerPreferencias()).toEqual(PADRAO)
  })

  it('salva e lê o tema', () => {
    salvarPreferencias({ tema: 'escuro' })
    expect(lerPreferencias().tema).toBe('escuro')
  })

  it('salvar não quebra quando setItem lança erro', () => {
    const espiao = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio')
    })
    expect(() => salvarPreferencias({ perfil: 'dono' })).not.toThrow()
    espiao.mockRestore()
  })
})
