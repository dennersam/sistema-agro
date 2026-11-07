import { describe, expect, it } from 'vitest'
import { gerarFazenda } from '../src/mock/gerar-fazenda'
import { gerarLeituras } from '../src/mock/gerar-leituras'
import { CENARIOS } from '../src/mock/cenarios'
import { criarAleatorio } from '../src/mock/aleatorio'
import {
  calcularAlertas,
  detectarClaudicacao,
  detectarCio,
  detectarFebre,
  detectarQuedaRuminacao,
} from '../src/domain/regras-alerta'
import type { Leitura } from '../src/domain/tipos'

const SEMENTE = 20261110
const AGORA = new Date(2026, 10, 10, 9, 0, 0)
const HORA = 3_600_000
const fazenda = gerarFazenda(SEMENTE, AGORA)
const porBrinco = new Map(fazenda.animais.map((a) => [a.brinco, a]))
const ultimaPorAnimal = new Map<string, Date>()
for (const s of fazenda.sensores) {
  const g = fazenda.gateways.find((x) => x.id === s.gatewayId)!
  ultimaPorAnimal.set(s.animalId, g.ultimaComunicacao)
}
const leiturasDe = (brinco: string): Leitura[] => {
  const a = porBrinco.get(brinco)!
  return gerarLeituras(a, AGORA, 10, SEMENTE, ultimaPorAnimal.get(a.id))
}
const leiturasPorAnimal = new Map(
  fazenda.animais.map((a) => [a.id, gerarLeituras(a, AGORA, 10, SEMENTE, ultimaPorAnimal.get(a.id))]),
)
const alertas = calcularAlertas(fazenda, leiturasPorAnimal)
const brincosCenario = new Set(CENARIOS.map((c) => c.brinco))

describe('gerarLeituras', () => {
  it('gera uma leitura por hora nos últimos 10 dias, terminando agora', () => {
    const l = leiturasDe('4521')
    expect(l.length).toBe(240)
    expect(l[l.length - 1].data.getTime()).toBe(AGORA.getTime())
  })

  it('é determinística', () => {
    expect(JSON.stringify(leiturasDe('3307'))).toBe(JSON.stringify(leiturasDe('3307')))
  })

  it('animal normal fica com temperatura entre 38,0 e 39,3 °C', () => {
    const normal = fazenda.animais.find((a) => !brincosCenario.has(a.brinco) && a.categoria === 'vaca_lactacao')!
    const l = leiturasPorAnimal.get(normal.id)!
    for (const x of l) {
      expect(x.temperatura).toBeGreaterThanOrEqual(38.0)
      expect(x.temperatura).toBeLessThanOrEqual(39.3)
    }
  })

  it('animais do gateway offline não têm leituras nas últimas 3 h', () => {
    const noNorte = fazenda.animais.find((a) => a.piqueteId === 'pq-norte')!
    const l = leiturasPorAnimal.get(noNorte.id)!
    expect(l[l.length - 1].data.getTime()).toBeLessThanOrEqual(AGORA.getTime() - 3 * HORA)
  })
})

describe('regras de alerta', () => {
  it('detecta febre alta na vaca 4521 e febre média na matriz 2873', () => {
    const f1 = detectarFebre(leiturasDe('4521'))!
    expect(f1).not.toBeNull()
    expect(f1.dados.temperaturaMax).toBeGreaterThanOrEqual(40.0)
    expect(f1.gravidade).toBe('alta')
    const f2 = detectarFebre(leiturasDe('2873'))!
    expect(f2.dados.temperaturaMax).toBeGreaterThanOrEqual(39.5)
    expect(f2.gravidade).toBe('media')
  })

  it('detecta cio com janela de inseminação de início + 8 h até início + 18 h', () => {
    for (const c of CENARIOS.filter((x) => x.tipo === 'cio')) {
      const alerta = detectarCio(leiturasDe(c.brinco))
      expect(alerta, c.brinco).not.toBeNull()
      const inicio = AGORA.getTime() - c.inicioHorasAtras * HORA
      expect(alerta!.inicio.getTime(), c.brinco).toBe(inicio)
      expect(alerta!.janelaInseminacao!.de.getTime()).toBe(inicio + 8 * HORA)
      expect(alerta!.janelaInseminacao!.ate.getTime()).toBe(inicio + 18 * HORA)
    }
  })

  it('detecta queda de ruminação (1874 alta, 6031 média)', () => {
    const r1 = detectarQuedaRuminacao(leiturasDe('1874'))!
    expect(r1.gravidade).toBe('alta')
    expect(r1.dados.ruminacaoPct).toBeLessThanOrEqual(50)
    const r2 = detectarQuedaRuminacao(leiturasDe('6031'))!
    expect(r2.gravidade).toBe('media')
    expect(r2.dados.ruminacaoPct).toBeLessThanOrEqual(70)
  })

  it('detecta claudicação no boi 1190', () => {
    expect(detectarClaudicacao(leiturasDe('1190'))).not.toBeNull()
  })

  it('animais sem cenário não geram alertas de sensor', () => {
    const r = criarAleatorio(7)
    const normais = fazenda.animais.filter((a) => !brincosCenario.has(a.brinco))
    for (let i = 0; i < 40; i++) {
      const a = r.escolher(normais)
      const l = leiturasPorAnimal.get(a.id)!
      expect(detectarFebre(l), a.brinco).toBeNull()
      expect(detectarCio(l), a.brinco).toBeNull()
      expect(detectarQuedaRuminacao(l), a.brinco).toBeNull()
      expect(detectarClaudicacao(l), a.brinco).toBeNull()
    }
  })

  it('leituras vazias não geram alerta', () => {
    expect(detectarFebre([])).toBeNull()
    expect(detectarCio([])).toBeNull()
    expect(detectarQuedaRuminacao([])).toBeNull()
    expect(detectarClaudicacao([])).toBeNull()
  })

  it('calcularAlertas: 1 gateway offline com animais sem dados', () => {
    const gw = alertas.filter((a) => a.tipo === 'gateway_offline')
    expect(gw.length).toBe(1)
    expect(gw[0].dados.animaisSemDados).toBeGreaterThan(0)
    expect(gw[0].gravidade).toBe('alta')
  })

  it('calcularAlertas: um alerta por animal por tipo, lista curta e todos os cenários presentes', () => {
    const chaves = alertas.map((a) => `${a.tipo}:${a.animalId ?? a.gatewayId}`)
    expect(new Set(chaves).size).toBe(chaves.length)
    expect(alertas.length).toBeGreaterThanOrEqual(10)
    expect(alertas.length).toBeLessThanOrEqual(25)
    for (const c of CENARIOS) {
      const a = porBrinco.get(c.brinco)!
      expect(alertas.some((x) => x.animalId === a.id && x.tipo === c.tipo), c.brinco).toBe(true)
    }
    for (const a of alertas) {
      expect(a.status).toBe('aberto')
      expect(a.resumo.length).toBeGreaterThan(10)
      expect(a.recomendacao.length).toBeGreaterThan(10)
    }
  })
})
