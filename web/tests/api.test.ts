import { beforeEach, describe, expect, it } from 'vitest'
import {
  getAlertas,
  getAnimal,
  getAnimais,
  getEventos,
  getIndicadores,
  getItensDoDia,
  getLeituras,
  getReproducao,
  getTarefas,
  reiniciarDemo,
} from '../src/api'
import { sessaoStore } from '../src/estado/sessao-store'
import { TIPOS_ITEM_DIA, type ConfigListaVet } from '../src/domain/tipos'

const AGORA = new Date(2026, 10, 10, 9, 0, 0)
const TUDO: ConfigListaVet = { tiposAtivos: [...TIPOS_ITEM_DIA], gravidadeMinima: 'baixa' }
const DIA = 24 * 3_600_000

async function animalPorBrinco(brinco: string) {
  const p = await getAnimais({ busca: brinco, pagina: 1, tamanho: 10 })
  return p.itens.find((a) => a.brinco === brinco)!
}

beforeEach(() => reiniciarDemo(AGORA))

describe('consultas', () => {
  it('getAnimal de id inexistente devolve null', async () => {
    expect(await getAnimal('nao-existe')).toBeNull()
  })

  it('getAnimais filtra e pagina', async () => {
    const leite = await getAnimais({ aptidao: 'leite', pagina: 1, tamanho: 50 })
    expect(leite.itens.length).toBe(50)
    expect(leite.total).toBeGreaterThan(400)
    expect(leite.itens.every((a) => a.aptidao === 'leite')).toBe(true)
    const vazio = await getAnimais({ busca: 'zzzz', pagina: 1, tamanho: 50 })
    expect(vazio.total).toBe(0)
    const piquete = await getAnimais({ piqueteId: 'pq-confinamento', pagina: 1, tamanho: 500 })
    expect(piquete.itens.every((a) => a.piqueteId === 'pq-confinamento')).toBe(true)
  })

  it('getLeituras devolve as últimas 24 h ou 7 dias', async () => {
    const a = await animalPorBrinco('4521')
    expect((await getLeituras(a.id, 1)).length).toBe(24)
    expect((await getLeituras(a.id, 7)).length).toBe(168)
  })

  it('getIndicadores traz números coerentes', async () => {
    const i = await getIndicadores()
    expect(i.totalAnimais).toBe(i.porAptidao.corte + i.porAptidao.leite)
    expect(i.taxaPrenhezPct).toBeGreaterThan(20)
    expect(i.taxaPrenhezPct).toBeLessThan(90)
    expect(i.leiteMedioLVacaDia).toBeGreaterThan(12)
    expect(i.sensoresOnlinePct).toBeGreaterThan(70)
    expect(i.sensoresOnlinePct).toBeLessThan(100)
    expect(i.evolucaoMensal.length).toBe(12)
    expect(i.alertasAbertosPorTipo.febre).toBe(2)
  })

  it('getReproducao lista os cios e os partos previstos', async () => {
    const r = await getReproducao()
    expect(r.cios.length).toBe(4)
    expect(r.partosPrevistos.length).toBeGreaterThanOrEqual(2)
  })
})

describe('lista do dia', () => {
  it('com todos os tipos desligados, fica vazia', async () => {
    expect(await getItensDoDia({ tiposAtivos: [], gravidadeMinima: 'baixa' })).toEqual([])
  })

  it('filtra por tipo e por gravidade mínima', async () => {
    const febres = await getItensDoDia({ tiposAtivos: ['febre'], gravidadeMinima: 'baixa' })
    expect(febres.length).toBe(2)
    expect(febres.every((i) => i.tipo === 'febre')).toBe(true)
    const altas = await getItensDoDia({ ...TUDO, gravidadeMinima: 'alta' })
    expect(altas.length).toBeGreaterThan(0)
    expect(altas.every((i) => i.gravidade === 'alta')).toBe(true)
  })

  it('ordena por gravidade e junta alertas e tarefas', async () => {
    const itens = await getItensDoDia(TUDO)
    expect(itens[0].gravidade).toBe('alta')
    expect(itens.some((i) => i.origem === 'tarefa')).toBe(true)
    expect(itens.some((i) => i.origem === 'alerta')).toBe(true)
    const ordem = { alta: 0, media: 1, baixa: 2 }
    for (let k = 1; k < itens.length; k++) {
      expect(ordem[itens[k].gravidade]).toBeGreaterThanOrEqual(ordem[itens[k - 1].gravidade])
    }
  })
})

describe('ações da sessão', () => {
  it('iniciar tratamento: muda status, registra evento, cria carência e tira da lista do dia', async () => {
    const vaca = await animalPorBrinco('4521')
    const [febre] = await getAlertas({ animalId: vaca.id, tipo: 'febre' })
    sessaoStore.despachar({ tipo: 'iniciar_tratamento', alertaId: febre.id, medicamento: 'Flunixina', carenciaDias: 3 })

    const [depois] = await getAlertas({ animalId: vaca.id, tipo: 'febre' })
    expect(depois.status).toBe('em_tratamento')
    const eventos = await getEventos(vaca.id)
    expect(eventos[0].tipo).toBe('tratamento')
    expect(eventos[0].descricao).toContain('Flunixina')
    const carencia = (await getTarefas({ animalId: vaca.id })).find((t) => t.tipo === 'fim_carencia')!
    expect(carencia.vencimento.getTime()).toBe(AGORA.getTime() + 3 * DIA)
    expect((await getAnimal(vaca.id))!.estadoSaude).toBe('em_tratamento')
    const itens = await getItensDoDia(TUDO)
    expect(itens.some((i) => i.id === febre.id)).toBe(false)
  })

  it('descartar tira o alerta da lista do dia', async () => {
    const vaca = await animalPorBrinco('2873')
    const [febre] = await getAlertas({ animalId: vaca.id, tipo: 'febre' })
    sessaoStore.despachar({ tipo: 'descartar', alertaId: febre.id, motivo: 'Animal ao sol' })
    expect((await getAlertas({ animalId: vaca.id }))[0].status).toBe('descartado')
    expect((await getItensDoDia(TUDO)).some((i) => i.id === febre.id)).toBe(false)
  })

  it('cio: confirmar e registrar inseminação', async () => {
    const vaca = await animalPorBrinco('3307')
    const [cio] = await getAlertas({ animalId: vaca.id, tipo: 'cio' })
    sessaoStore.despachar({ tipo: 'confirmar_cio', alertaId: cio.id })
    sessaoStore.despachar({ tipo: 'registrar_inseminacao', alertaId: cio.id, touroOuSemen: 'HOL-7703' })
    const eventos = await getEventos(vaca.id)
    expect(eventos.map((e) => e.tipo).slice(0, 2)).toEqual(['inseminacao', 'cio'])
    expect((await getAnimal(vaca.id))!.estadoReprodutivo).toBe('inseminada')
    expect((await getAlertas({ animalId: vaca.id, tipo: 'cio' }))[0].status).toBe('resolvido')
  })

  it('registrar parto cria o bezerro e a mãe fica recém-parida', async () => {
    const vaca = await animalPorBrinco('7782')
    const [parto] = await getAlertas({ animalId: vaca.id, tipo: 'parto_iminente' })
    const antes = (await getAnimais({ pagina: 1, tamanho: 1 })).total
    sessaoStore.despachar({ tipo: 'registrar_parto', alertaId: parto.id, sexoBezerro: 'F' })
    expect((await getAnimais({ pagina: 1, tamanho: 1 })).total).toBe(antes + 1)
    const filhos = (await getAnimais({ pagina: 1, tamanho: 2000 })).itens.filter((a) => a.maeBrinco === '7782' && a.categoria === 'bezerra')
    expect(filhos.some((f) => f.nascimento.getTime() === AGORA.getTime())).toBe(true)
    expect((await getAnimal(vaca.id))!.estadoReprodutivo).toBe('recem_parida')
  })

  it('concluir tarefa tira da lista do dia', async () => {
    const itens = await getItensDoDia({ tiposAtivos: ['vacina'], gravidadeMinima: 'baixa' })
    const alvo = itens[0]
    sessaoStore.despachar({ tipo: 'concluir_tarefa', tarefaId: alvo.id })
    const depois = await getItensDoDia({ tiposAtivos: ['vacina'], gravidadeMinima: 'baixa' })
    expect(depois.some((i) => i.id === alvo.id)).toBe(false)
  })

  it('reiniciarDemo volta ao estado inicial', async () => {
    const vaca = await animalPorBrinco('4521')
    const [febre] = await getAlertas({ animalId: vaca.id, tipo: 'febre' })
    sessaoStore.despachar({ tipo: 'descartar', alertaId: febre.id })
    reiniciarDemo(AGORA)
    expect((await getAlertas({ animalId: vaca.id, tipo: 'febre' }))[0].status).toBe('aberto')
  })
})
