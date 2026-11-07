import type { Animal, Leitura } from '../domain/tipos'
import { criarAleatorio, sementeDe } from './aleatorio'
import { CENARIOS, type Cenario } from './cenarios'

const HORA = 3_600_000
const cenarioPorBrinco = new Map<string, Cenario>(CENARIOS.map((c) => [c.brinco, c]))

/** Fator de atividade pela hora do dia: baixa de madrugada, picos de manhã e no fim da tarde. */
function fatorAtividade(hora: number): number {
  if (hora < 5) return 0.35
  if (hora < 8) return 0.9 + (hora - 5) * 0.15
  if (hora < 11) return 1.35
  if (hora < 15) return 0.95
  if (hora < 19) return 1.3
  if (hora < 22) return 0.8
  return 0.45
}

/** Ruminação concentra-se à noite e nos períodos de descanso (min/h). */
function baseRuminacao(hora: number): number {
  if (hora < 5 || hora >= 22) return 26
  if (hora >= 11 && hora < 15) return 22
  return 15
}

/**
 * Gera uma leitura por hora para os últimos `dias` dias, terminando na hora de `agora`.
 * Leituras depois de `ultimaComunicacao` (gateway fora do ar) não existem.
 */
export function gerarLeituras(
  animal: Animal,
  agora: Date,
  dias: number,
  semente: number,
  ultimaComunicacao?: Date,
): Leitura[] {
  const r = criarAleatorio(sementeDe(animal.id, semente))
  const cen = cenarioPorBrinco.get(animal.brinco)
  const t0 = agora.getTime()
  const inicioCen = cen ? t0 - cen.inicioHorasAtras * HORA : Infinity
  const nivel = r.real(320, 520) // atividade média do animal
  const ritmoRum = r.real(0.9, 1.1)
  const tempBase = r.real(38.65, 38.85)
  const fase = r.real(0, Math.PI * 2)
  const total = dias * 24
  const leituras: Leitura[] = []

  for (let k = total - 1; k >= 0; k--) {
    const t = t0 - k * HORA
    const data = new Date(t)
    const hora = data.getHours()

    let temperatura = tempBase + 0.18 * Math.sin((2 * Math.PI * hora) / 24 + fase) + r.normal(0, 0.06)
    // queda breve ao beber água fria (o bolus registra)
    if (r.chance(0.06)) temperatura -= r.real(0.3, 0.6)
    temperatura = Math.min(39.25, Math.max(38.05, temperatura))

    let atividade = nivel * fatorAtividade(hora) * Math.max(0.6, r.normal(1, 0.12))
    let ruminacao = baseRuminacao(hora) * ritmoRum * Math.max(0.7, r.normal(1, 0.08))

    if (cen && t >= inicioCen) {
      const horasDesde = (t - inicioCen) / HORA
      switch (cen.tipo) {
        case 'febre': {
          const pico = 39.6 + 0.7 * cen.intensidade
          temperatura = Math.min(pico, 39.6 + horasDesde * 0.15) + r.normal(0, 0.04)
          temperatura = Math.max(39.55, temperatura)
          atividade *= 0.7
          ruminacao *= 0.7
          break
        }
        case 'cio':
          if (horasDesde <= 14) {
            atividade = nivel * Math.max(fatorAtividade(hora), 1) * r.real(2.4, 3.2)
            ruminacao *= 0.75
          }
          break
        case 'queda_ruminacao':
          ruminacao *= 1 - 0.55 * cen.intensidade
          atividade *= 0.85
          break
        case 'claudicacao':
          atividade *= 0.42
          break
        case 'parto_iminente':
          break
      }
    }

    // leituras de uma hora em que o gateway já estava sem comunicação (tolerância de 30 min) não chegam
    if (ultimaComunicacao && t - ultimaComunicacao.getTime() > 30 * 60_000) continue
    leituras.push({
      data,
      temperatura: Math.round(temperatura * 100) / 100,
      atividade: Math.round(atividade),
      ruminacao: Math.round(ruminacao * 10) / 10,
    })
  }
  return leituras
}
