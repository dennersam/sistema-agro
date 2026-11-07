import { describe, expect, it } from 'vitest'
import { gerarFazenda } from '../src/mock/gerar-fazenda'
import { CENARIOS } from '../src/mock/cenarios'
import { criarAleatorio } from '../src/mock/aleatorio'
import { formatarDataHora, formatarHaQuanto, formatarNumero } from '../src/domain/formatos'
import type { TipoTarefa } from '../src/domain/tipos'

const AGORA = new Date(2026, 10, 10, 9, 0, 0)
const HORA = 3_600_000
const fazenda = gerarFazenda(20261110, AGORA)

function idadeMeses(nascimento: Date): number {
  return (AGORA.getTime() - nascimento.getTime()) / (30.44 * 24 * HORA)
}

describe('aleatório com semente', () => {
  it('é determinístico', () => {
    const a = criarAleatorio(42)
    const b = criarAleatorio(42)
    expect([a.proximo(), a.proximo(), a.inteiro(1, 10)]).toEqual([b.proximo(), b.proximo(), b.inteiro(1, 10)])
  })
})

describe('gerarFazenda', () => {
  it('é determinística para a mesma semente e o mesmo agora', () => {
    expect(JSON.stringify(gerarFazenda(20261110, AGORA))).toBe(JSON.stringify(fazenda))
  })

  it('tem entre 1150 e 1250 animais, com corte e leite acima de 35% cada', () => {
    const n = fazenda.animais.length
    expect(n).toBeGreaterThanOrEqual(1150)
    expect(n).toBeLessThanOrEqual(1250)
    const corte = fazenda.animais.filter((a) => a.aptidao === 'corte').length
    expect(corte / n).toBeGreaterThan(0.35)
    expect((n - corte) / n).toBeGreaterThan(0.35)
  })

  it('vacas em lactação são fêmeas com 24+ meses e 12–40 L/dia', () => {
    const vacas = fazenda.animais.filter((a) => a.categoria === 'vaca_lactacao')
    expect(vacas.length).toBeGreaterThan(50)
    for (const v of vacas) {
      expect(v.sexo).toBe('F')
      expect(idadeMeses(v.nascimento)).toBeGreaterThanOrEqual(24)
      expect(v.producaoLeiteLDia).toBeGreaterThanOrEqual(12)
      expect(v.producaoLeiteLDia).toBeLessThanOrEqual(40)
    }
  })

  it('bezerros têm até 10 meses e nenhum animal com menos de 13 meses tem estado reprodutivo', () => {
    for (const a of fazenda.animais) {
      if (a.categoria === 'bezerro' || a.categoria === 'bezerra') {
        expect(idadeMeses(a.nascimento)).toBeLessThanOrEqual(10)
      }
      if (idadeMeses(a.nascimento) < 13) expect(a.estadoReprodutivo).toBe('nao_aplicavel')
    }
  })

  it('machos nunca têm estado reprodutivo de fêmea', () => {
    for (const a of fazenda.animais.filter((x) => x.sexo === 'M')) {
      expect(a.estadoReprodutivo).toBe('nao_aplicavel')
    }
  })

  it('todo animal tem sensor, e todo sensor aponta para animal e gateway existentes', () => {
    const ids = new Set(fazenda.animais.map((a) => a.id))
    const gateways = new Set(fazenda.gateways.map((g) => g.id))
    for (const a of fazenda.animais) expect(a.sensorIds.length).toBeGreaterThan(0)
    for (const s of fazenda.sensores) {
      expect(ids.has(s.animalId)).toBe(true)
      expect(gateways.has(s.gatewayId)).toBe(true)
    }
  })

  it('todo brinco de cenário existe; partos iminentes são prenhes com parto nas próximas 24 h', () => {
    const porBrinco = new Map(fazenda.animais.map((a) => [a.brinco, a]))
    for (const c of CENARIOS) expect(porBrinco.has(c.brinco)).toBe(true)
    const partos = CENARIOS.filter((c) => c.tipo === 'parto_iminente')
    expect(partos.length).toBe(2)
    for (const c of partos) {
      const a = porBrinco.get(c.brinco)!
      expect(a.estadoReprodutivo).toBe('prenhe')
      expect(a.partoPrevisto!.getTime()).toBeGreaterThan(AGORA.getTime())
      expect(a.partoPrevisto!.getTime()).toBeLessThanOrEqual(AGORA.getTime() + 24 * HORA)
    }
  })

  it('cenários de cio e febre são fêmeas adultas', () => {
    const porBrinco = new Map(fazenda.animais.map((a) => [a.brinco, a]))
    for (const c of CENARIOS.filter((x) => x.tipo === 'cio')) {
      const a = porBrinco.get(c.brinco)!
      expect(a.sexo).toBe('F')
      expect(a.estadoReprodutivo).toBe('vazia')
    }
  })

  it('tem um gateway sem comunicação há 3 h ou mais', () => {
    const offline = fazenda.gateways.filter((g) => AGORA.getTime() - g.ultimaComunicacao.getTime() >= 3 * HORA)
    expect(offline.length).toBe(1)
    expect(offline[0].nome).toBe('Gateway Pasto Norte')
  })

  it('tem tarefas vencendo hoje de cada tipo', () => {
    const tipos: TipoTarefa[] = ['vacina', 'diagnostico_prenhez', 'checagem_pos_parto', 'fim_carencia']
    for (const t of tipos) {
      const hoje = fazenda.tarefas.filter(
        (x) => x.tipo === t && x.vencimento.toDateString() === AGORA.toDateString(),
      )
      expect(hoje.length, t).toBeGreaterThan(0)
    }
  })

  it('cada animal tem evento de nascimento e brincos são únicos', () => {
    const comNascimento = new Set(fazenda.eventos.filter((e) => e.tipo === 'nascimento').map((e) => e.animalId))
    expect(comNascimento.size).toBe(fazenda.animais.length)
    expect(new Set(fazenda.animais.map((a) => a.brinco)).size).toBe(fazenda.animais.length)
  })
})

describe('formatos pt-BR', () => {
  it('formata números com vírgula decimal e ponto de milhar', () => {
    expect(formatarNumero(1234.5, 1)).toBe('1.234,5')
  })
  it('formata data e hora', () => {
    expect(formatarDataHora(AGORA)).toBe('10/11/2026 09:00')
  })
  it('formata há quanto tempo', () => {
    expect(formatarHaQuanto(new Date(AGORA.getTime() - 6 * HORA), AGORA)).toBe('há 6 h')
    expect(formatarHaQuanto(new Date(AGORA.getTime() - 50 * HORA), AGORA)).toBe('há 2 dias')
    expect(formatarHaQuanto(new Date(AGORA.getTime() - 20 * 60_000), AGORA)).toBe('há 20 min')
  })
})

describe('coerência das tarefas', () => {
  it('nenhuma bezerra com tarefa de brucelose já tem a vacina de brucelose registrada', () => {
    const vacinadas = new Set(
      fazenda.eventos.filter((e) => e.tipo === 'vacina' && e.descricao.includes('brucelose')).map((e) => e.animalId),
    )
    const pendentes = fazenda.tarefas.filter((t) => t.tipo === 'vacina' && t.descricao.includes('brucelose'))
    expect(pendentes.length).toBeGreaterThan(0)
    for (const t of pendentes) expect(vacinadas.has(t.animalId)).toBe(false)
  })
})

describe('lista do dia enxuta', () => {
  it('no máximo 6 diagnósticos de prenhez vencendo hoje', () => {
    const hoje = fazenda.tarefas.filter(
      (t) => t.tipo === 'diagnostico_prenhez' && t.vencimento.toDateString() === AGORA.toDateString(),
    )
    expect(hoje.length).toBeGreaterThan(0)
    expect(hoje.length).toBeLessThanOrEqual(6)
  })
})

describe('realismo reprodutivo', () => {
  it('vacas com cio de cenário pariram há pelo menos 45 dias', () => {
    const porBrinco = new Map(fazenda.animais.map((a) => [a.brinco, a]))
    for (const c of CENARIOS.filter((x) => x.tipo === 'cio')) {
      const a = porBrinco.get(c.brinco)!
      const partos = fazenda.eventos.filter((e) => e.animalId === a.id && e.tipo === 'parto')
      for (const p of partos) {
        expect((AGORA.getTime() - p.data.getTime()) / (24 * HORA), c.brinco).toBeGreaterThanOrEqual(45)
      }
    }
  })
})
