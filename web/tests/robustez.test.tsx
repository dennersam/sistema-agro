import { describe, expect, it, vi } from 'vitest'
import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import { PreferenciasProvider, usePreferencias } from '../src/estado/PreferenciasContext'
import { useConsulta } from '../src/estado/sessao'

describe('preferências com armazenamento bloqueado', () => {
  it('trocar o tema não apaga o perfil escolhido na mesma sessão', () => {
    const espiao = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const { result } = renderHook(() => usePreferencias(), { wrapper: PreferenciasProvider })
    act(() => result.current.atualizar({ perfil: 'veterinario' }))
    act(() => result.current.atualizar({ tema: 'escuro' }))
    expect(result.current.preferencias.perfil).toBe('veterinario')
    expect(result.current.preferencias.tema).toBe('escuro')
    espiao.mockRestore()
  })
})

describe('useConsulta', () => {
  it('quando a consulta falha, para de carregar e expõe o erro', async () => {
    function Tela() {
      const { carregando, erro } = useConsulta(() => Promise.reject(new Error('API fora do ar')), [])
      return <p>{carregando ? 'carregando' : erro ? `erro: ${erro.message}` : 'ok'}</p>
    }
    render(<Tela />)
    await waitFor(() => expect(screen.getByText('erro: API fora do ar')).toBeInTheDocument())
  })
})
