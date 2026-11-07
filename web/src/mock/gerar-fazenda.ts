import type {
  Animal,
  Aptidao,
  Categoria,
  EstadoReprodutivo,
  EventoVida,
  Fazenda,
  Gateway,
  Lote,
  Piquete,
  Sensor,
  Sexo,
  Tarefa,
} from '../domain/tipos'
import { criarAleatorio, type Aleatorio } from './aleatorio'
import { CENARIOS } from './cenarios'

const HORA = 3_600_000
const DIA = 24 * HORA
const MES = 30.44 * DIA
const GESTACAO_DIAS = 283

// ---------------------------------------------------------------- estrutura física

const PIQUETES: Piquete[] = [
  { id: 'pq-maternidade', nome: 'Maternidade', areaHa: 8, gatewayId: 'gw-sede', x: 14, y: 30 },
  { id: 'pq-bezerreiro', nome: 'Bezerreiro', areaHa: 3, gatewayId: 'gw-sede', x: 14, y: 12 },
  { id: 'pq-lactacao-a', nome: 'Lactação A', areaHa: 22, gatewayId: 'gw-sede', x: 38, y: 12 },
  { id: 'pq-lactacao-b', nome: 'Lactação B', areaHa: 24, gatewayId: 'gw-sede', x: 38, y: 30 },
  { id: 'pq-secas', nome: 'Vacas secas', areaHa: 18, gatewayId: 'gw-sede', x: 14, y: 48 },
  { id: 'pq-recria-1', nome: 'Recria 1', areaHa: 60, gatewayId: 'gw-norte', x: 63, y: 12 },
  { id: 'pq-norte', nome: 'Pasto Norte', areaHa: 140, gatewayId: 'gw-norte', x: 86, y: 26 },
  { id: 'pq-sul', nome: 'Pasto Sul', areaHa: 180, gatewayId: 'gw-sul', x: 80, y: 72 },
  { id: 'pq-recria-2', nome: 'Recria 2', areaHa: 70, gatewayId: 'gw-sul', x: 54, y: 80 },
  { id: 'pq-confinamento', nome: 'Confinamento', areaHa: 6, gatewayId: 'gw-confinamento', x: 20, y: 76 },
]

interface DefLote extends Lote {
  categorias: Categoria[]
}

const LOTES: DefLote[] = [
  { id: 'lt-lactacao-alta', nome: 'Lactação alta produção', aptidao: 'leite', piqueteId: 'pq-lactacao-a', categorias: ['vaca_lactacao'] },
  { id: 'lt-lactacao-media', nome: 'Lactação média', aptidao: 'leite', piqueteId: 'pq-lactacao-b', categorias: ['vaca_lactacao'] },
  { id: 'lt-secas', nome: 'Vacas secas', aptidao: 'leite', piqueteId: 'pq-secas', categorias: ['vaca_seca'] },
  { id: 'lt-pre-parto', nome: 'Pré-parto', aptidao: 'leite', piqueteId: 'pq-maternidade', categorias: [] },
  { id: 'lt-novilhas-leite', nome: 'Novilhas leite', aptidao: 'leite', piqueteId: 'pq-recria-2', categorias: ['novilha'] },
  { id: 'lt-bezerras-leite', nome: 'Bezerras leite', aptidao: 'leite', piqueteId: 'pq-bezerreiro', categorias: ['bezerra'] },
  { id: 'lt-matrizes-nelore', nome: 'Matrizes Nelore', aptidao: 'corte', piqueteId: 'pq-sul', categorias: ['matriz_corte'] },
  { id: 'lt-matrizes-angus', nome: 'Matrizes Angus', aptidao: 'corte', piqueteId: 'pq-norte', categorias: ['matriz_corte'] },
  { id: 'lt-bezerros-pe', nome: 'Bezerros ao pé', aptidao: 'corte', piqueteId: 'pq-sul', categorias: ['bezerro', 'bezerra'] },
  { id: 'lt-recria-femeas', nome: 'Recria fêmeas', aptidao: 'corte', piqueteId: 'pq-recria-2', categorias: ['novilha'] },
  { id: 'lt-recria-machos', nome: 'Recria machos', aptidao: 'corte', piqueteId: 'pq-recria-1', categorias: ['garrote'] },
  { id: 'lt-terminacao', nome: 'Terminação', aptidao: 'corte', piqueteId: 'pq-confinamento', categorias: ['boi'] },
  { id: 'lt-touros', nome: 'Touros', aptidao: 'corte', piqueteId: 'pq-norte', categorias: ['touro'] },
]

const NOMES_VACA = ['Mimosa', 'Estrela', 'Pintada', 'Princesa', 'Boneca', 'Malhada', 'Serena', 'Jabuticaba', 'Faceira', 'Graúna', 'Fortuna', 'Lua', 'Neblina', 'Cereja', 'Açucena']

const SEMEN: Record<string, string[]> = {
  Nelore: ['NEL-4471', 'NEL-3120', 'NEL-5208'],
  Angus: ['ANG-2210', 'ANG-1934'],
  Brangus: ['BRG-0711'],
  Holandês: ['HOL-7703', 'HOL-6615', 'HOL-8042'],
  Girolando: ['GIR-1180', 'GIR-2391'],
  Jersey: ['JER-0932'],
}

// ---------------------------------------------------------------- definição do rebanho

interface Grupo {
  quantidade: number
  aptidao: Aptidao
  categoria: Categoria
  sexo: Sexo | 'ambos'
  idadeMeses: [number, number]
  racas: string[]
  loteId: string
}

const GRUPOS: Grupo[] = [
  // leite
  { quantidade: 260, aptidao: 'leite', categoria: 'vaca_lactacao', sexo: 'F', idadeMeses: [28, 96], racas: ['Holandês', 'Holandês', 'Girolando', 'Jersey'], loteId: 'lt-lactacao-alta' },
  { quantidade: 60, aptidao: 'leite', categoria: 'vaca_seca', sexo: 'F', idadeMeses: [32, 100], racas: ['Holandês', 'Girolando', 'Jersey'], loteId: 'lt-secas' },
  { quantidade: 120, aptidao: 'leite', categoria: 'novilha', sexo: 'F', idadeMeses: [9, 26], racas: ['Holandês', 'Girolando', 'Jersey'], loteId: 'lt-novilhas-leite' },
  { quantidade: 80, aptidao: 'leite', categoria: 'bezerra', sexo: 'F', idadeMeses: [0.2, 8], racas: ['Holandês', 'Girolando', 'Jersey'], loteId: 'lt-bezerras-leite' },
  // corte
  { quantidade: 170, aptidao: 'corte', categoria: 'matriz_corte', sexo: 'F', idadeMeses: [30, 110], racas: ['Nelore'], loteId: 'lt-matrizes-nelore' },
  { quantidade: 90, aptidao: 'corte', categoria: 'matriz_corte', sexo: 'F', idadeMeses: [30, 100], racas: ['Angus', 'Brangus'], loteId: 'lt-matrizes-angus' },
  { quantidade: 150, aptidao: 'corte', categoria: 'bezerro', sexo: 'ambos', idadeMeses: [0.3, 8], racas: ['Nelore', 'Nelore', 'Angus', 'Brangus'], loteId: 'lt-bezerros-pe' },
  { quantidade: 80, aptidao: 'corte', categoria: 'novilha', sexo: 'F', idadeMeses: [10, 24], racas: ['Nelore', 'Angus', 'Brangus'], loteId: 'lt-recria-femeas' },
  { quantidade: 90, aptidao: 'corte', categoria: 'garrote', sexo: 'M', idadeMeses: [10, 20], racas: ['Nelore', 'Angus', 'Brangus'], loteId: 'lt-recria-machos' },
  { quantidade: 90, aptidao: 'corte', categoria: 'boi', sexo: 'M', idadeMeses: [20, 30], racas: ['Nelore', 'Angus', 'Brangus'], loteId: 'lt-terminacao' },
  { quantidade: 10, aptidao: 'corte', categoria: 'touro', sexo: 'M', idadeMeses: [36, 84], racas: ['Nelore', 'Angus'], loteId: 'lt-touros' },
]

// ---------------------------------------------------------------- funções auxiliares

function pesoEstimado(a: { aptidao: Aptidao; categoria: Categoria; raca: string; sexo: Sexo }, idadeMeses: number, r: Aleatorio): number {
  const dias = idadeMeses * 30.44
  const jersey = a.raca === 'Jersey'
  const nasc = a.aptidao === 'leite' ? (jersey ? 26 : 40) : 32
  const gmd = a.aptidao === 'leite' ? (jersey ? 0.5 : 0.7) : a.sexo === 'M' ? 0.78 : 0.62
  const teto =
    a.categoria === 'touro' ? 900 : a.categoria === 'boi' || a.categoria === 'garrote' ? 560 : a.aptidao === 'leite' ? (jersey ? 420 : 620) : 480
  return Math.round(Math.min(teto, nasc + gmd * dias) * r.real(0.92, 1.08))
}

function producaoLeite(raca: string, delDias: number, r: Aleatorio): number {
  const pico = raca === 'Holandês' ? r.real(30, 38) : raca === 'Jersey' ? r.real(20, 25) : r.real(17, 24)
  // curva de lactação simplificada: sobe até ~60 dias e cai devagar
  const fator = delDias < 60 ? 0.78 + 0.22 * (delDias / 60) : Math.max(0.55, 1 - (delDias - 60) * 0.0018)
  return Math.min(40, Math.max(12, Math.round(pico * fator * 10) / 10))
}

// ---------------------------------------------------------------- gerador

export function gerarFazenda(semente: number, agora: Date): Fazenda {
  const r = criarAleatorio(semente)
  const t0 = agora.getTime()
  const antes = (ms: number) => new Date(t0 - ms)

  // gateways
  const gateways: Gateway[] = [
    { id: 'gw-sede', nome: 'Gateway Sede', piqueteId: 'pq-lactacao-b', conexao: 'fibra', ultimaComunicacao: antes(2 * 60_000) },
    { id: 'gw-norte', nome: 'Gateway Pasto Norte', piqueteId: 'pq-norte', conexao: 'satelite', ultimaComunicacao: antes(3 * HORA + 12 * 60_000) },
    { id: 'gw-sul', nome: 'Gateway Pasto Sul', piqueteId: 'pq-sul', conexao: '4G', ultimaComunicacao: antes(4 * 60_000) },
    { id: 'gw-confinamento', nome: 'Gateway Confinamento', piqueteId: 'pq-confinamento', conexao: '4G', ultimaComunicacao: antes(60_000) },
  ]
  const gatewayDoPiquete = new Map(PIQUETES.map((p) => [p.id, p.gatewayId]))
  const piqueteDoLote = new Map(LOTES.map((l) => [l.id, l.piqueteId]))

  // brincos únicos embaralhados (os de cenário ficam reservados)
  const reservados = new Set(CENARIOS.map((c) => c.brinco))
  const brincosLivres: string[] = []
  for (let n = 1000; n <= 9999; n++) if (!reservados.has(String(n))) brincosLivres.push(String(n))
  for (let i = brincosLivres.length - 1; i > 0; i--) {
    const j = Math.floor(r.proximo() * (i + 1))
    ;[brincosLivres[i], brincosLivres[j]] = [brincosLivres[j], brincosLivres[i]]
  }
  let proximoBrinco = 0

  const animais: Animal[] = []
  const eventos: EventoVida[] = []
  const tarefas: Tarefa[] = []
  const sensores: Sensor[] = []
  let seqEvento = 0
  let seqTarefa = 0
  let diagnosticosHoje = 0
  const evento = (animalId: string, tipo: EventoVida['tipo'], data: Date, descricao: string, detalhes?: Record<string, string>) => {
    if (data.getTime() > t0) return
    eventos.push({ id: `ev-${++seqEvento}`, animalId, tipo, data, descricao, detalhes })
  }
  const tarefa = (animalId: string, tipo: Tarefa['tipo'], vencimento: Date, descricao: string) => {
    tarefas.push({ id: `tf-${++seqTarefa}`, animalId, tipo, vencimento, descricao, concluida: false })
  }

  // 1) cria os animais de cada grupo
  for (const g of GRUPOS) {
    for (let i = 0; i < g.quantidade; i++) {
      const raca = r.escolher(g.racas)
      const sexo: Sexo = g.sexo === 'ambos' ? (r.chance(0.5) ? 'M' : 'F') : g.sexo
      let categoria = g.categoria
      if (categoria === 'bezerro' && sexo === 'F') categoria = 'bezerra'
      const idade = r.real(g.idadeMeses[0], g.idadeMeses[1])
      let loteId = g.loteId
      if (categoria === 'vaca_lactacao' && raca !== 'Holandês') loteId = 'lt-lactacao-media'
      const id = `an-${String(animais.length + 1).padStart(4, '0')}`
      animais.push({
        id,
        brinco: brincosLivres[proximoBrinco++],
        aptidao: g.aptidao,
        sexo,
        raca,
        nascimento: antes(idade * MES),
        categoria,
        loteId,
        piqueteId: piqueteDoLote.get(loteId)!,
        paiCodigo: r.escolher(SEMEN[raca] ?? SEMEN.Nelore),
        pesoKg: 0,
        estadoSaude: 'saudavel',
        estadoReprodutivo: 'nao_aplicavel',
        sensorIds: [],
      })
    }
  }

  // 2) atribui os brincos dos cenários a animais compatíveis (fora do gateway offline)
  const usados = new Set<string>()
  for (const c of CENARIOS) {
    const candidato = animais.find((a) => {
      if (usados.has(a.id) || a.categoria !== c.alvo || a.aptidao !== c.aptidao) return false
      if (gatewayDoPiquete.get(a.piqueteId) === 'gw-norte') return false
      const idade = (t0 - a.nascimento.getTime()) / MES
      if ((c.tipo === 'cio' || c.tipo === 'parto_iminente') && c.alvo === 'novilha') return idade >= 18
      return true
    })!
    usados.add(candidato.id)
    candidato.brinco = c.brinco
  }
  const cenarioDo = new Map(CENARIOS.map((c) => [c.brinco, c]))

  // 3) reprodução, produção, peso, eventos de vida
  for (const a of animais) {
    const idade = (t0 - a.nascimento.getTime()) / MES
    const cen = cenarioDo.get(a.brinco)
    a.pesoKg = pesoEstimado(a, idade, r)
    evento(a.id, 'nascimento', a.nascimento, a.maeBrinco ? `Nascimento (mãe ${a.maeBrinco})` : 'Nascimento', { pai: a.paiCodigo ?? '-' })

    // pesagens: ao nascer, desmama (~7 meses) e trimestrais
    for (let m = 0; m <= idade; m += m < 7 ? 7 : 3) {
      const peso = pesoEstimado(a, m, r)
      evento(a.id, 'pesagem', new Date(a.nascimento.getTime() + m * MES), `Pesagem: ${peso} kg`, { pesoKg: String(peso) })
    }
    // vacinas
    if (idade >= 3) evento(a.id, 'vacina', new Date(a.nascimento.getTime() + 3 * MES), 'Vacina contra clostridioses')
    if (a.sexo === 'F' && idade >= 5) evento(a.id, 'vacina', new Date(a.nascimento.getTime() + 5 * MES), 'Vacina contra brucelose (B19)')
    if (idade >= 12) evento(a.id, 'vacina', antes(r.inteiro(20, 300) * DIA), 'Vacina contra raiva (reforço anual)')

    if (a.sexo !== 'F' || idade < 13) continue

    // fêmeas em idade reprodutiva
    let estado: EstadoReprodutivo = 'vazia'
    let delDias: number | undefined
    if (a.categoria === 'vaca_lactacao') {
      delDias = r.inteiro(5, 320)
      const sorteio = r.proximo()
      estado = delDias < 30 ? 'recem_parida' : delDias < 70 ? 'vazia' : sorteio < 0.25 ? 'vazia' : sorteio < 0.45 ? 'inseminada' : 'prenhe'
    } else if (a.categoria === 'vaca_seca') {
      estado = 'prenhe'
    } else if (a.categoria === 'matriz_corte') {
      const sorteio = r.proximo()
      estado = sorteio < 0.12 ? 'recem_parida' : sorteio < 0.4 ? 'vazia' : sorteio < 0.55 ? 'inseminada' : 'prenhe'
      if (estado === 'recem_parida') delDias = r.inteiro(3, 29)
    } else if (a.categoria === 'novilha') {
      const sorteio = r.proximo()
      estado = idade < 15 ? 'vazia' : sorteio < 0.45 ? 'vazia' : sorteio < 0.65 ? 'inseminada' : 'prenhe'
    }

    if (cen?.tipo === 'cio') {
      estado = 'vazia'
      // o primeiro cio após o parto vem por volta de 45 dias
      if (delDias !== undefined && delDias < 50) delDias = r.inteiro(55, 95)
    }
    if (cen?.tipo === 'parto_iminente') estado = 'prenhe'
    a.estadoReprodutivo = estado

    // partos anteriores (vacas e matrizes)
    if (a.categoria === 'vaca_lactacao' || a.categoria === 'vaca_seca' || a.categoria === 'matriz_corte') {
      const ultimoParto = delDias !== undefined ? delDias : estado === 'prenhe' ? r.inteiro(320, 420) : r.inteiro(60, 300)
      const dataParto = antes(ultimoParto * DIA)
      evento(a.id, 'parto', dataParto, 'Parto normal')
      if (a.categoria === 'vaca_lactacao') {
        a.producaoLeiteLDia = producaoLeite(a.raca, ultimoParto, r)
      }
    }

    if (estado === 'inseminada' || estado === 'prenhe') {
      let diasDesde: number
      if (cen?.tipo === 'parto_iminente') {
        a.partoPrevisto = new Date(t0 + -cen.inicioHorasAtras * HORA)
        diasDesde = (a.partoPrevisto.getTime() - t0) / DIA * -1 + GESTACAO_DIAS
      } else if (estado === 'inseminada') {
        diasDesde = r.inteiro(1, 34)
      } else if (a.categoria === 'vaca_seca') {
        diasDesde = r.inteiro(225, 279)
      } else {
        diasDesde = r.inteiro(40, a.categoria === 'novilha' ? 200 : 220)
      }
      a.dataInseminacao = antes(diasDesde * DIA)
      a.partoPrevisto ??= new Date(a.dataInseminacao.getTime() + GESTACAO_DIAS * DIA)
      const touro = r.escolher(SEMEN[a.raca] ?? SEMEN.Nelore)
      const metodo = a.aptidao === 'corte' && r.chance(0.6) ? 'IATF' : 'IA'
      evento(a.id, 'inseminacao', a.dataInseminacao, `Inseminação (${metodo}) — sêmen ${touro}`, { semen: touro, metodo })
      if (estado === 'prenhe') {
        evento(a.id, 'diagnostico_prenhez', new Date(a.dataInseminacao.getTime() + 32 * DIA), 'Diagnóstico de prenhez: positivo (ultrassom)')
      }
      if (estado === 'inseminada' && diasDesde >= 30) {
        // no máximo 5 para hoje; as demais ficam para os próximos dias (agenda realista)
        const hoje = diagnosticosHoje++ < 5
        const venc = hoje ? new Date(t0 + r.inteiro(0, 3) * HORA) : new Date(t0 + r.inteiro(1, 5) * DIA)
        tarefa(a.id, 'diagnostico_prenhez', venc, 'Diagnóstico de prenhez (30+ dias da inseminação)')
      } else if (estado === 'inseminada') {
        tarefa(a.id, 'diagnostico_prenhez', new Date(a.dataInseminacao.getTime() + 30 * DIA), 'Diagnóstico de prenhez (30 dias da inseminação)')
      }
    }

    if (estado === 'recem_parida' && delDias !== undefined) {
      const checagem = new Date(t0 - delDias * DIA + 7 * DIA)
      if (checagem.getTime() >= t0 - 12 * HORA) {
        tarefa(a.id, 'checagem_pos_parto', checagem.getTime() < t0 ? new Date(t0 + HORA) : checagem, 'Checagem pós-parto (7 dias)')
      }
    }
    if (cen?.tipo === 'parto_iminente') a.loteId = 'lt-pre-parto'
    a.piqueteId = piqueteDoLote.get(a.loteId)!
  }

  // garante ao menos uma checagem pós-parto hoje
  if (!tarefas.some((t) => t.tipo === 'checagem_pos_parto' && t.vencimento.toDateString() === agora.toDateString())) {
    const recem = animais.filter((a) => a.estadoReprodutivo === 'recem_parida').slice(0, 3)
    for (const a of recem) tarefa(a.id, 'checagem_pos_parto', new Date(t0 + 2 * HORA), 'Checagem pós-parto (7 dias)')
  }
  // garante diagnósticos de prenhez hoje
  if (!tarefas.some((t) => t.tipo === 'diagnostico_prenhez' && t.vencimento.toDateString() === agora.toDateString())) {
    const ins = animais.filter((a) => a.estadoReprodutivo === 'inseminada').slice(0, 4)
    for (const a of ins) tarefa(a.id, 'diagnostico_prenhez', new Date(t0 + HORA), 'Diagnóstico de prenhez (30+ dias da inseminação)')
  }

  // 4) vacinas a vencer: brucelose nas bezerras de 3–5 meses (ainda sem a vacina, aplicada aos 5 meses)
  const bezerrasParaVacinar = animais.filter((a) => {
    const idade = (t0 - a.nascimento.getTime()) / MES
    return a.categoria === 'bezerra' && idade >= 3 && idade < 5
  })
  bezerrasParaVacinar.forEach((a, i) => {
    const venc = i < 8 ? new Date(t0 + r.inteiro(1, 6) * HORA) : new Date(t0 + r.inteiro(2, 30) * DIA)
    tarefa(a.id, 'vacina', venc, 'Vacina contra brucelose (B19) — dose única')
  })

  // 5) tratamentos em andamento com fim de carência
  const tratados = animais.filter((a) => a.categoria === 'vaca_lactacao' && !cenarioDo.has(a.brinco)).slice(10, 13)
  tratados.forEach((a, i) => {
    a.estadoSaude = 'em_tratamento'
    const inicio = antes((i === 0 ? 4 : 2) * DIA)
    evento(a.id, 'tratamento', inicio, i === 0 ? 'Tratamento de mastite clínica — Cefquinoma intramamária' : 'Tratamento de pneumonia — Oxitetraciclina', {
      medicamento: i === 0 ? 'Cefquinoma' : 'Oxitetraciclina',
      carenciaDias: i === 0 ? '4' : '7',
    })
    tarefa(a.id, 'fim_carencia', i === 0 ? new Date(t0 + 3 * HORA) : new Date(inicio.getTime() + 7 * DIA), 'Fim da carência do leite — liberar para o tanque')
  })

  // 6) estado de saúde dos animais de cenário
  for (const a of animais) {
    const cen = cenarioDo.get(a.brinco)
    if (cen && (cen.tipo === 'febre' || cen.tipo === 'queda_ruminacao' || cen.tipo === 'claudicacao')) a.estadoSaude = 'observacao'
    if (cen?.tipo === 'febre' && a.producaoLeiteLDia) a.producaoLeiteLDia = Math.max(12, Math.round(a.producaoLeiteLDia * 0.72 * 10) / 10)
  }

  // 7) mães dos bezerros (pareia com matrizes/vacas recém-paridas ou com partos recentes)
  const maesCorte = animais.filter((a) => a.categoria === 'matriz_corte')
  const maesLeite = animais.filter((a) => a.categoria === 'vaca_lactacao')
  for (const a of animais) {
    if (a.categoria !== 'bezerro' && a.categoria !== 'bezerra' && a.categoria !== 'novilha') continue
    const maes = a.aptidao === 'corte' ? maesCorte : maesLeite
    a.maeBrinco = r.escolher(maes).brinco
    const ev = eventos.find((e) => e.animalId === a.id && e.tipo === 'nascimento')
    if (ev) ev.descricao = `Nascimento (mãe ${a.maeBrinco})`
  }

  // 8) nomes para algumas vacas de leite
  for (const a of maesLeite) if (r.chance(0.3)) a.nome = r.escolher(NOMES_VACA)

  // 9) sensores
  let seqSensor = 0
  for (const a of animais) {
    const gw = gatewayDoPiquete.get(a.piqueteId)!
    const gateway = gateways.find((g) => g.id === gw)!
    const offline = gw === 'gw-norte'
    const criar = (tipo: Sensor['tipo']) => {
      const id = `sn-${String(++seqSensor).padStart(5, '0')}`
      sensores.push({
        id,
        tipo,
        animalId: a.id,
        gatewayId: gw,
        bateriaPct: r.chance(0.03) ? r.inteiro(6, 19) : r.inteiro(35, 100),
        sinalDbm: r.inteiro(-118, -72),
        ultimaComunicacao: offline ? gateway.ultimaComunicacao : antes(r.inteiro(1, 14) * 60_000),
      })
      a.sensorIds.push(id)
    }
    if (a.categoria === 'bezerro' || a.categoria === 'bezerra') criar('brinco')
    else criar('bolus')
    if (a.categoria === 'vaca_lactacao') criar('coleira')
  }

  // ordena tarefas por vencimento
  tarefas.sort((x, y) => x.vencimento.getTime() - y.vencimento.getTime())

  return {
    nome: 'Fazenda Boa Vista',
    agora,
    animais,
    lotes: LOTES.map(({ categorias: _c, ...l }) => l),
    piquetes: PIQUETES.map((p) => ({ ...p })),
    gateways,
    sensores,
    eventos,
    tarefas,
  }
}
