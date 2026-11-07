import type { Categoria } from '../domain/tipos'

export type TipoCenario = 'febre' | 'cio' | 'parto_iminente' | 'queda_ruminacao' | 'claudicacao'

export interface Cenario {
  brinco: string
  tipo: TipoCenario
  /** há quantas horas o problema começou (para parto: daqui a quantas horas, com sinal negativo) */
  inicioHorasAtras: number
  /** categoria do animal que recebe o cenário */
  alvo: Categoria
  aptidao: 'corte' | 'leite'
  /** intensidade 0–1 (febre: 1 = 40,3 °C; ruminação: 1 = queda de 55%) */
  intensidade: number
}

/** Animais com situações plantadas para a demonstração. */
export const CENARIOS: Cenario[] = [
  { brinco: '4521', tipo: 'febre', inicioHorasAtras: 6, alvo: 'vaca_lactacao', aptidao: 'leite', intensidade: 1 },
  { brinco: '2873', tipo: 'febre', inicioHorasAtras: 14, alvo: 'matriz_corte', aptidao: 'corte', intensidade: 0.4 },
  { brinco: '3307', tipo: 'cio', inicioHorasAtras: 5, alvo: 'vaca_lactacao', aptidao: 'leite', intensidade: 1 },
  { brinco: '3954', tipo: 'cio', inicioHorasAtras: 3, alvo: 'vaca_lactacao', aptidao: 'leite', intensidade: 1 },
  { brinco: '5120', tipo: 'cio', inicioHorasAtras: 9, alvo: 'novilha', aptidao: 'leite', intensidade: 1 },
  { brinco: '6648', tipo: 'cio', inicioHorasAtras: 7, alvo: 'matriz_corte', aptidao: 'corte', intensidade: 1 },
  { brinco: '7782', tipo: 'parto_iminente', inicioHorasAtras: -10, alvo: 'novilha', aptidao: 'leite', intensidade: 1 },
  { brinco: '2219', tipo: 'parto_iminente', inicioHorasAtras: -20, alvo: 'vaca_seca', aptidao: 'leite', intensidade: 1 },
  { brinco: '1874', tipo: 'queda_ruminacao', inicioHorasAtras: 30, alvo: 'vaca_lactacao', aptidao: 'leite', intensidade: 1 },
  { brinco: '6031', tipo: 'queda_ruminacao', inicioHorasAtras: 22, alvo: 'vaca_lactacao', aptidao: 'leite', intensidade: 0.6 },
  { brinco: '1190', tipo: 'claudicacao', inicioHorasAtras: 60, alvo: 'boi', aptidao: 'corte', intensidade: 1 },
]
