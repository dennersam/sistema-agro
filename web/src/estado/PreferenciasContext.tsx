import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Preferencias } from '../domain/tipos'
import { gravarPreferencias, lerPreferencias } from './preferencias'

interface ValorPreferencias {
  preferencias: Preferencias
  atualizar: (parcial: Partial<Preferencias>) => void
}

const Contexto = createContext<ValorPreferencias | null>(null)

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<Preferencias>(() => lerPreferencias())

  const atualizar = useCallback((parcial: Partial<Preferencias>) => {
    // mescla com o estado em memória (não com o que foi gravado), para não perder nada se o navegador bloquear o armazenamento
    setPreferencias((atual) => {
      const novas = { ...atual, ...parcial }
      gravarPreferencias(novas)
      return novas
    })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = preferencias.tema
  }, [preferencias.tema])

  return <Contexto.Provider value={{ preferencias, atualizar }}>{children}</Contexto.Provider>
}

export function usePreferencias(): ValorPreferencias {
  const valor = useContext(Contexto)
  if (!valor) throw new Error('usePreferencias fora de PreferenciasProvider')
  return valor
}
