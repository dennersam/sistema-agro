// Camada de acesso a dados. Hoje lê a fazenda simulada em memória;
// depois, as mesmas funções passarão a chamar a API ASP.NET Core sem mudar as telas.

import type {
  Alerta,
  Animal,
  Aptidao,
  Categoria,
  ConfigListaVet,
  EstadoReprodutivo,
  EstadoSaude,
  EventoVida,
  Fazenda,
  Gateway,
  Gravidade,
  ItemDia,
  Leitura,
  Lote,
  Pagina,
  Piquete,
  Sensor,
  StatusAlerta,
  Tarefa,
  TipoAlerta,
  TipoTarefa,
} from '../domain/tipos'
import { gerarFazenda } from '../mock/gerar-fazenda'
import { gerarLeituras } from '../mock/gerar-leituras'
import { calcularAlertas } from '../domain/regras-alerta'
import { NOME_CURTO_CATEGORIA, RECOMENDACAO_TAREFA } from '../domain/rotulos'
import { sessaoStore } from '../estado/sessao-store'
import { criarAleatorio, sementeDe } from '../mock/aleatorio'

export const SEMENTE = 20261110
const DIAS_LEITURAS = 10
const HORA = 3_600_000
const DIA = 24 * HORA

interface Base {
  fazenda: Fazenda
  leituras: Map<string, Leitura[]>
  alertas: Alerta[]
}

let base: Base | null = null

function horaCheia(d: Date): Date {
  const x = new Date(d)
  x.setMinutes(0, 0, 0)
  return x
}

/** Recria a fazenda simulada e zera as ações da demonstração. */
export function reiniciarDemo(agora: Date = horaCheia(new Date())): void {
  const fazenda = gerarFazenda(SEMENTE, agora)
  const gatewayDe = new Map(fazenda.gateways.map((g) => [g.id, g]))
  const leituras = new Map<string, Leitura[]>()
  for (const a of fazenda.animais) {
    const sensor = fazenda.sensores.find((s) => s.id === a.sensorIds[0])
    const gw = sensor ? gatewayDe.get(sensor.gatewayId) : undefined
    leituras.set(a.id, gerarLeituras(a, agora, DIAS_LEITURAS, SEMENTE, gw?.ultimaComunicacao))
  }
  base = { fazenda, leituras, alertas: calcularAlertas(fazenda, leituras) }
  sessaoStore.configurar(
    () => ({ alertas: alertasAtuais(), animais: animaisAtuais() }),
    () => agora,
  )
  sessaoStore.reiniciar()
}

function b(): Base {
  if (!base) reiniciarDemo()
  return base!
}

// ---------------------------------------------------------------- dados com as ações da sessão aplicadas

function animaisAtuais(): Animal[] {
  const s = sessaoStore.get()
  const alterados = b().fazenda.animais.map((a) => (s.alteracoesAnimais[a.id] ? { ...a, ...s.alteracoesAnimais[a.id] } : a))
  return [...alterados, ...s.animaisExtras]
}

function alertasAtuais(): Alerta[] {
  const s = sessaoStore.get()
  return b().alertas.map((a) => (s.statusAlertas[a.id] ? { ...a, status: s.statusAlertas[a.id] } : a))
}

function tarefasAtuais(): Tarefa[] {
  const s = sessaoStore.get()
  const concluidas = new Set(s.tarefasConcluidas)
  return [...b().fazenda.tarefas, ...s.tarefasExtras]
    .map((t) => (concluidas.has(t.id) ? { ...t, concluida: true } : t))
    .sort((x, y) => x.vencimento.getTime() - y.vencimento.getTime())
}

function eventosAtuais(): EventoVida[] {
  return [...b().fazenda.eventos, ...sessaoStore.get().eventosExtras]
}

// ---------------------------------------------------------------- consultas

export interface ResumoFazenda {
  nome: string
  agora: Date
  totalAnimais: number
}

export async function getFazenda(): Promise<ResumoFazenda> {
  return { nome: b().fazenda.nome, agora: b().fazenda.agora, totalAnimais: animaisAtuais().length }
}

export function getAgora(): Date {
  return b().fazenda.agora
}

export interface Indicadores {
  totalAnimais: number
  porAptidao: Record<Aptidao, number>
  porCategoria: Record<Categoria, number>
  taxaPrenhezPct: number
  gmdMedioKg: number
  leiteMedioLVacaDia: number
  leiteTotalLDia: number
  vacasLactacao: number
  sensoresOnlinePct: number
  alertasAbertosPorTipo: Record<TipoAlerta, number>
  evolucaoMensal: { mes: string; animais: number; leiteL: number }[]
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export async function getIndicadores(): Promise<Indicadores> {
  const animais = animaisAtuais()
  const agora = b().fazenda.agora
  const porAptidao: Record<Aptidao, number> = { corte: 0, leite: 0 }
  const porCategoria = {} as Record<Categoria, number>
  for (const a of animais) {
    porAptidao[a.aptidao]++
    porCategoria[a.categoria] = (porCategoria[a.categoria] ?? 0) + 1
  }
  const aptas = animais.filter((a) => a.estadoReprodutivo !== 'nao_aplicavel')
  const prenhes = aptas.filter((a) => a.estadoReprodutivo === 'prenhe').length
  const lactacao = animais.filter((a) => a.categoria === 'vaca_lactacao')
  const leiteTotal = lactacao.reduce((s, a) => s + (a.producaoLeiteLDia ?? 0), 0)

  // GMD: recria e terminação de corte, pelas duas últimas pesagens
  const pesagens = new Map<string, EventoVida[]>()
  for (const e of eventosAtuais()) if (e.tipo === 'pesagem') pesagens.set(e.animalId, [...(pesagens.get(e.animalId) ?? []), e])
  const gmds: number[] = []
  for (const a of animais) {
    if (a.aptidao !== 'corte' || !['garrote', 'boi', 'novilha'].includes(a.categoria)) continue
    const p = (pesagens.get(a.id) ?? []).sort((x, y) => x.data.getTime() - y.data.getTime())
    if (p.length < 2) continue
    const [x, y] = p.slice(-2)
    const dias = (y.data.getTime() - x.data.getTime()) / DIA
    if (dias > 0) gmds.push((Number(y.detalhes!.pesoKg) - Number(x.detalhes!.pesoKg)) / dias)
  }

  const sensores = b().fazenda.sensores
  const online = sensores.filter((s) => agora.getTime() - s.ultimaComunicacao.getTime() <= 30 * 60_000).length

  const abertos = {} as Record<TipoAlerta, number>
  for (const t of ['febre', 'cio', 'parto_iminente', 'queda_ruminacao', 'claudicacao', 'gateway_offline'] as TipoAlerta[]) abertos[t] = 0
  for (const a of alertasAtuais()) if (a.status === 'aberto') abertos[a.tipo]++

  // evolução simulada dos últimos 12 meses, terminando nos números de hoje
  const evolucaoMensal = Array.from({ length: 12 }, (_, i) => {
    const mesesAtras = 11 - i
    const d = new Date(agora.getFullYear(), agora.getMonth() - mesesAtras, 1)
    const sazonal = 1 + 0.06 * Math.sin(((d.getMonth() - 2) / 12) * 2 * Math.PI)
    return {
      mes: `${MESES[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`,
      animais: Math.round(animais.length * (1 - mesesAtras * 0.009) + (mesesAtras % 3) * 4),
      leiteL: Math.round(leiteTotal * 30 * sazonal * (1 - mesesAtras * 0.006)),
    }
  })

  return {
    totalAnimais: animais.length,
    porAptidao,
    porCategoria,
    taxaPrenhezPct: aptas.length ? Math.round((prenhes / aptas.length) * 100) : 0,
    gmdMedioKg: gmds.length ? Math.round((gmds.reduce((s, x) => s + x, 0) / gmds.length) * 100) / 100 : 0,
    leiteMedioLVacaDia: lactacao.length ? Math.round((leiteTotal / lactacao.length) * 10) / 10 : 0,
    leiteTotalLDia: Math.round(leiteTotal),
    vacasLactacao: lactacao.length,
    sensoresOnlinePct: Math.round((online / sensores.length) * 1000) / 10,
    alertasAbertosPorTipo: abertos,
    evolucaoMensal,
  }
}

export interface FiltroAnimais {
  busca?: string
  aptidao?: Aptidao
  loteId?: string
  piqueteId?: string
  categoria?: Categoria
  estadoSaude?: EstadoSaude
  estadoReprodutivo?: EstadoReprodutivo
  pagina: number
  tamanho: number
}

export async function getAnimais(f: FiltroAnimais): Promise<Pagina<Animal>> {
  const busca = f.busca?.trim().toLowerCase()
  const filtrados = animaisAtuais()
    .filter(
      (a) =>
        (!busca || a.brinco.toLowerCase().includes(busca) || a.nome?.toLowerCase().includes(busca)) &&
        (!f.aptidao || a.aptidao === f.aptidao) &&
        (!f.loteId || a.loteId === f.loteId) &&
        (!f.piqueteId || a.piqueteId === f.piqueteId) &&
        (!f.categoria || a.categoria === f.categoria) &&
        (!f.estadoSaude || a.estadoSaude === f.estadoSaude) &&
        (!f.estadoReprodutivo || a.estadoReprodutivo === f.estadoReprodutivo),
    )
    .sort((x, y) => {
      if (busca) {
        const ex = Number(x.brinco.toLowerCase() === busca)
        const ey = Number(y.brinco.toLowerCase() === busca)
        if (ex !== ey) return ey - ex
      }
      return Number(x.brinco) - Number(y.brinco)
    })
  const inicio = (f.pagina - 1) * f.tamanho
  return { itens: filtrados.slice(inicio, inicio + f.tamanho), total: filtrados.length, pagina: f.pagina, tamanho: f.tamanho }
}

export async function getAnimal(id: string): Promise<Animal | null> {
  return animaisAtuais().find((a) => a.id === id) ?? null
}

export async function getLeituras(animalId: string, dias: number): Promise<Leitura[]> {
  const l = b().leituras.get(animalId) ?? []
  const limite = b().fazenda.agora.getTime() - dias * DIA
  return l.filter((x) => x.data.getTime() > limite)
}

/** Produção diária de leite (L) dos últimos `dias` dias — simulada a partir da média atual da vaca. */
export async function getProducaoLeite(animalId: string, dias: number): Promise<{ data: Date; litros: number }[]> {
  const a = animaisAtuais().find((x) => x.id === animalId)
  if (!a?.producaoLeiteLDia) return []
  const r = criarAleatorio(sementeDe(animalId, SEMENTE + 1))
  const agora = b().fazenda.agora
  const temFebre = b().alertas.some((x) => x.animalId === animalId && x.tipo === 'febre')
  return Array.from({ length: dias }, (_, i) => {
    const diasAtras = dias - 1 - i
    const data = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - diasAtras)
    const normal = (a.producaoLeiteLDia! / (temFebre ? 0.72 : 1)) * r.real(0.94, 1.06)
    const litros = temFebre && diasAtras === 0 ? a.producaoLeiteLDia! : normal
    return { data, litros: Math.round(litros * 10) / 10 }
  })
}

export async function getEventos(animalId: string): Promise<EventoVida[]> {
  const extras = sessaoStore.get().eventosExtras.filter((e) => e.animalId === animalId).reverse()
  const doBase = b().fazenda.eventos.filter((e) => e.animalId === animalId)
  return [...extras, ...doBase].sort((x, y) => y.data.getTime() - x.data.getTime())
}

/** Eventos de um tipo nos últimos `dias` dias, do mais recente para o mais antigo. */
export async function getEventosPorTipo(tipo: EventoVida['tipo'], dias: number): Promise<EventoVida[]> {
  const limite = b().fazenda.agora.getTime() - dias * DIA
  return eventosAtuais()
    .filter((e) => e.tipo === tipo && e.data.getTime() >= limite)
    .sort((x, y) => y.data.getTime() - x.data.getTime())
}

export interface FiltroAlertas {
  tipo?: TipoAlerta
  status?: StatusAlerta
  gravidade?: Gravidade
  animalId?: string
}

const ORDEM_GRAVIDADE: Record<Gravidade, number> = { alta: 0, media: 1, baixa: 2 }

export async function getAlertas(f: FiltroAlertas = {}): Promise<Alerta[]> {
  return alertasAtuais()
    .filter(
      (a) =>
        (!f.tipo || a.tipo === f.tipo) &&
        (!f.status || a.status === f.status) &&
        (!f.gravidade || a.gravidade === f.gravidade) &&
        (!f.animalId || a.animalId === f.animalId),
    )
    .sort((x, y) => ORDEM_GRAVIDADE[x.gravidade] - ORDEM_GRAVIDADE[y.gravidade] || x.inicio.getTime() - y.inicio.getTime())
}

export async function getAlerta(id: string): Promise<Alerta | null> {
  return alertasAtuais().find((a) => a.id === id) ?? null
}

/** Itens do dia: alertas abertos + tarefas pendentes até o fim de hoje, conforme a configuração do usuário. */
export async function getItensDoDia(config: ConfigListaVet): Promise<ItemDia[]> {
  const agora = b().fazenda.agora
  const fimDoDia = new Date(agora)
  fimDoDia.setHours(23, 59, 59, 999)
  const animais = new Map(animaisAtuais().map((a) => [a.id, a]))
  const lotes = new Map(b().fazenda.lotes.map((l) => [l.id, l.nome]))
  const gateways = new Map(b().fazenda.gateways.map((g) => [g.id, g]))
  const ativos = new Set(config.tiposAtivos)
  const limite = ORDEM_GRAVIDADE[config.gravidadeMinima]
  const tituloAnimal = (a?: Animal) => (a ? `${NOME_CURTO_CATEGORIA[a.categoria]} ${a.brinco}${a.nome ? ` · ${a.nome}` : ''}` : '')

  const itens: ItemDia[] = []
  for (const al of alertasAtuais()) {
    if (al.status !== 'aberto' || !ativos.has(al.tipo)) continue
    const a = al.animalId ? animais.get(al.animalId) : undefined
    itens.push({
      id: al.id,
      origem: 'alerta',
      tipo: al.tipo,
      gravidade: al.gravidade,
      animalId: al.animalId,
      titulo: a ? tituloAnimal(a) : (gateways.get(al.gatewayId!)?.nome ?? 'Gateway'),
      motivo: al.resumo,
      recomendacao: al.recomendacao,
      desde: al.inicio,
      loteNome: a ? lotes.get(a.loteId) : undefined,
    })
  }
  for (const t of tarefasAtuais()) {
    if (t.concluida || t.vencimento.getTime() > fimDoDia.getTime() || !ativos.has(t.tipo)) continue
    const a = animais.get(t.animalId)
    itens.push({
      id: t.id,
      origem: 'tarefa',
      tipo: t.tipo,
      gravidade: t.tipo === 'fim_carencia' ? 'media' : 'baixa',
      animalId: t.animalId,
      titulo: tituloAnimal(a),
      motivo: t.descricao,
      recomendacao: RECOMENDACAO_TAREFA[t.tipo],
      desde: t.vencimento,
      loteNome: a ? lotes.get(a.loteId) : undefined,
    })
  }
  return itens
    .filter((i) => ORDEM_GRAVIDADE[i.gravidade] <= limite)
    .sort((x, y) => ORDEM_GRAVIDADE[x.gravidade] - ORDEM_GRAVIDADE[y.gravidade] || x.desde.getTime() - y.desde.getTime())
}

export async function getLotes(): Promise<Lote[]> {
  return b().fazenda.lotes
}
export async function getPiquetes(): Promise<Piquete[]> {
  return b().fazenda.piquetes
}
export async function getGateways(): Promise<Gateway[]> {
  return b().fazenda.gateways
}
export async function getSensores(f: { animalId?: string } = {}): Promise<Sensor[]> {
  return b().fazenda.sensores.filter((s) => !f.animalId || s.animalId === f.animalId)
}

export interface FiltroTarefas {
  tipo?: TipoTarefa
  animalId?: string
  ateDias?: number
  incluirConcluidas?: boolean
}

export async function getTarefas(f: FiltroTarefas = {}): Promise<Tarefa[]> {
  const agora = b().fazenda.agora.getTime()
  return tarefasAtuais().filter(
    (t) =>
      (!f.tipo || t.tipo === f.tipo) &&
      (!f.animalId || t.animalId === f.animalId) &&
      (f.ateDias === undefined || t.vencimento.getTime() <= agora + f.ateDias * DIA) &&
      (f.incluirConcluidas || !t.concluida),
  )
}

export interface Reproducao {
  cios: Alerta[]
  inseminacoes: EventoVida[]
  diagnosticos: EventoVida[]
  diagnosticosPendentes: Tarefa[]
  partosPrevistos: Animal[]
}

export async function getReproducao(): Promise<Reproducao> {
  const agora = b().fazenda.agora.getTime()
  const eventos = eventosAtuais()
  const recentes = (tipo: EventoVida['tipo'], dias: number) =>
    eventos
      .filter((e) => e.tipo === tipo && e.data.getTime() >= agora - dias * DIA)
      .sort((x, y) => y.data.getTime() - x.data.getTime())
  return {
    cios: alertasAtuais().filter((a) => a.tipo === 'cio' && a.status === 'aberto'),
    inseminacoes: recentes('inseminacao', 30),
    diagnosticos: recentes('diagnostico_prenhez', 60),
    diagnosticosPendentes: tarefasAtuais().filter((t) => t.tipo === 'diagnostico_prenhez' && !t.concluida && t.vencimento.getTime() <= agora + 7 * DIA),
    partosPrevistos: animaisAtuais()
      .filter((a) => a.estadoReprodutivo === 'prenhe' && a.partoPrevisto && a.partoPrevisto.getTime() <= agora + 30 * DIA)
      .sort((x, y) => x.partoPrevisto!.getTime() - y.partoPrevisto!.getTime()),
  }
}

/** Mapa id → brinco/nome do lote, útil para listas. */
export async function getMapasAuxiliares(): Promise<{ lotes: Map<string, Lote>; piquetes: Map<string, Piquete>; animais: Map<string, Animal> }> {
  return {
    lotes: new Map(b().fazenda.lotes.map((l) => [l.id, l])),
    piquetes: new Map(b().fazenda.piquetes.map((p) => [p.id, p])),
    animais: new Map(animaisAtuais().map((a) => [a.id, a])),
  }
}
