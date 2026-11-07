import { useCallback, useEffect, useState, useSyncExternalStore, type DependencyList } from 'react'
import { sessaoStore, type AcaoSessao } from './sessao-store'

export type { AcaoSessao } from './sessao-store'

/** Acesso ao estado da demonstração. `versao` muda a cada ação, para as telas reconsultarem. */
export function useSessao() {
  const versao = useSyncExternalStore(sessaoStore.assinar, sessaoStore.versao)
  const despachar = useCallback((acao: AcaoSessao) => sessaoStore.despachar(acao), [])
  return { versao, estado: sessaoStore.get(), despachar }
}

/** Executa uma consulta da API e refaz quando as dependências mudam ou quando uma ação é registrada. */
export function useConsulta<T>(consulta: () => Promise<T>, deps: DependencyList): { dados: T | undefined; carregando: boolean; erro: Error | undefined } {
  const { versao } = useSessao()
  const [dados, setDados] = useState<T>()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<Error>()
  useEffect(() => {
    let ativo = true
    setCarregando(true)
    consulta().then(
      (r) => {
        if (!ativo) return
        setDados(r)
        setErro(undefined)
        setCarregando(false)
      },
      (e: unknown) => {
        if (!ativo) return
        setErro(e instanceof Error ? e : new Error(String(e)))
        setCarregando(false)
      },
    )
    return () => {
      ativo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versao, ...deps])
  return { dados, carregando, erro }
}
