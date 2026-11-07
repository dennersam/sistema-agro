import type { Alerta, Animal, EventoVida, Sexo, StatusAlerta, Tarefa } from '../domain/tipos'
import { ROTULO_TIPO_ALERTA } from '../domain/rotulos'

// Ações feitas durante a demonstração. Ficam só em memória: recarregar a página volta ao início.

export type AcaoSessao =
  | { tipo: 'iniciar_tratamento'; alertaId: string; medicamento: string; carenciaDias: number }
  | { tipo: 'descartar'; alertaId: string; motivo?: string }
  | { tipo: 'resolver'; alertaId: string }
  | { tipo: 'confirmar_cio'; alertaId: string }
  | { tipo: 'registrar_inseminacao'; alertaId: string; touroOuSemen: string }
  | { tipo: 'registrar_parto'; alertaId: string; sexoBezerro: Sexo }
  | { tipo: 'verificar_gateway'; alertaId: string }
  | { tipo: 'concluir_tarefa'; tarefaId: string }

export interface EstadoSessao {
  statusAlertas: Record<string, StatusAlerta>
  cioConfirmado: string[]
  eventosExtras: EventoVida[]
  tarefasConcluidas: string[]
  tarefasExtras: Tarefa[]
  animaisExtras: Animal[]
  alteracoesAnimais: Record<string, Partial<Animal>>
}

/** Dados de que o redutor precisa para montar eventos (alertas e animais atuais). */
export interface ContextoSessao {
  alertas: Alerta[]
  animais: Animal[]
}

export const ESTADO_INICIAL: EstadoSessao = {
  statusAlertas: {},
  cioConfirmado: [],
  eventosExtras: [],
  tarefasConcluidas: [],
  tarefasExtras: [],
  animaisExtras: [],
  alteracoesAnimais: {},
}

const DIA = 24 * 3_600_000

export function reduzirSessao(estado: EstadoSessao, acao: AcaoSessao, agora: Date, ctx: ContextoSessao): EstadoSessao {
  if (acao.tipo === 'concluir_tarefa') {
    return { ...estado, tarefasConcluidas: [...estado.tarefasConcluidas, acao.tarefaId] }
  }

  const alerta = ctx.alertas.find((a) => a.id === acao.alertaId)
  if (!alerta) return estado
  const animal = alerta.animalId ? ctx.animais.find((a) => a.id === alerta.animalId) : undefined
  const n = estado.eventosExtras.length + estado.tarefasExtras.length + estado.animaisExtras.length + 1
  const novo: EstadoSessao = {
    ...estado,
    statusAlertas: { ...estado.statusAlertas },
    eventosExtras: [...estado.eventosExtras],
    tarefasExtras: [...estado.tarefasExtras],
    animaisExtras: [...estado.animaisExtras],
    alteracoesAnimais: { ...estado.alteracoesAnimais },
  }
  const evento = (e: Omit<EventoVida, 'id' | 'data'>) =>
    novo.eventosExtras.push({ ...e, id: `ev-s${n}-${novo.eventosExtras.length}`, data: agora })
  const alterar = (id: string, mudanca: Partial<Animal>) => {
    novo.alteracoesAnimais[id] = { ...novo.alteracoesAnimais[id], ...mudanca }
  }

  switch (acao.tipo) {
    case 'iniciar_tratamento':
      novo.statusAlertas[alerta.id] = 'em_tratamento'
      if (animal) {
        evento({
          animalId: animal.id,
          tipo: 'tratamento',
          descricao: `Tratamento iniciado (${ROTULO_TIPO_ALERTA[alerta.tipo].toLowerCase()}) — ${acao.medicamento}, carência de ${acao.carenciaDias} dias`,
          detalhes: { medicamento: acao.medicamento, carenciaDias: String(acao.carenciaDias) },
        })
        novo.tarefasExtras.push({
          id: `tf-s${n}`,
          animalId: animal.id,
          tipo: 'fim_carencia',
          vencimento: new Date(agora.getTime() + acao.carenciaDias * DIA),
          descricao: `Fim da carência de ${acao.medicamento}`,
          concluida: false,
        })
        alterar(animal.id, { estadoSaude: 'em_tratamento' })
      }
      break
    case 'descartar':
      novo.statusAlertas[alerta.id] = 'descartado'
      if (animal) {
        evento({
          animalId: animal.id,
          tipo: 'alerta',
          descricao: `Alerta de ${ROTULO_TIPO_ALERTA[alerta.tipo].toLowerCase()} descartado${acao.motivo ? ` — ${acao.motivo}` : ''}`,
        })
        if (animal.estadoSaude === 'observacao') alterar(animal.id, { estadoSaude: 'saudavel' })
      }
      break
    case 'resolver':
      novo.statusAlertas[alerta.id] = 'resolvido'
      if (animal) alterar(animal.id, { estadoSaude: 'saudavel' })
      break
    case 'confirmar_cio':
      novo.cioConfirmado = [...estado.cioConfirmado, alerta.id]
      if (animal) evento({ animalId: animal.id, tipo: 'cio', descricao: 'Cio confirmado pelo veterinário' })
      break
    case 'registrar_inseminacao':
      novo.statusAlertas[alerta.id] = 'resolvido'
      if (animal) {
        evento({
          animalId: animal.id,
          tipo: 'inseminacao',
          descricao: `Inseminação (IA) — sêmen ${acao.touroOuSemen}`,
          detalhes: { semen: acao.touroOuSemen, metodo: 'IA' },
        })
        alterar(animal.id, { estadoReprodutivo: 'inseminada', dataInseminacao: agora })
        novo.tarefasExtras.push({
          id: `tf-s${n}`,
          animalId: animal.id,
          tipo: 'diagnostico_prenhez',
          vencimento: new Date(agora.getTime() + 30 * DIA),
          descricao: 'Diagnóstico de prenhez (30 dias da inseminação)',
          concluida: false,
        })
      }
      break
    case 'registrar_parto':
      novo.statusAlertas[alerta.id] = 'resolvido'
      if (animal) {
        const id = `an-novo-${n}`
        const femea = acao.sexoBezerro === 'F'
        novo.animaisExtras.push({
          id,
          brinco: String(10000 + n),
          aptidao: animal.aptidao,
          sexo: acao.sexoBezerro,
          raca: animal.raca,
          nascimento: agora,
          categoria: femea ? 'bezerra' : 'bezerro',
          loteId: animal.aptidao === 'leite' ? 'lt-bezerras-leite' : 'lt-bezerros-pe',
          piqueteId: animal.aptidao === 'leite' ? 'pq-bezerreiro' : 'pq-sul',
          maeBrinco: animal.brinco,
          paiCodigo: undefined,
          pesoKg: animal.aptidao === 'leite' ? 38 : 32,
          estadoSaude: 'saudavel',
          estadoReprodutivo: 'nao_aplicavel',
          sensorIds: [],
        })
        novo.eventosExtras.push({ id: `ev-s${n}-n`, animalId: id, tipo: 'nascimento', data: agora, descricao: `Nascimento (mãe ${animal.brinco})` })
        evento({ animalId: animal.id, tipo: 'parto', descricao: `Parto registrado — ${femea ? 'bezerra' : 'bezerro'} brinco ${10000 + n}` })
        alterar(animal.id, { estadoReprodutivo: 'recem_parida', partoPrevisto: undefined })
        novo.tarefasExtras.push({
          id: `tf-s${n}`,
          animalId: animal.id,
          tipo: 'checagem_pos_parto',
          vencimento: new Date(agora.getTime() + 7 * DIA),
          descricao: 'Checagem pós-parto (7 dias)',
          concluida: false,
        })
      }
      break
    case 'verificar_gateway':
      novo.statusAlertas[alerta.id] = 'resolvido'
      break
  }
  return novo
}

// ---------------------------------------------------------------- store observável

type Ouvinte = () => void

function criarStore() {
  let estado = ESTADO_INICIAL
  let versao = 0
  let contexto: () => ContextoSessao = () => ({ alertas: [], animais: [] })
  let agora = () => new Date()
  const ouvintes = new Set<Ouvinte>()
  const avisar = () => {
    versao++
    ouvintes.forEach((o) => o())
  }
  return {
    get: () => estado,
    versao: () => versao,
    /** A API registra de onde vêm os alertas/animais atuais e o "agora" da demonstração. */
    configurar(ctx: () => ContextoSessao, relogio: () => Date) {
      contexto = ctx
      agora = relogio
    },
    despachar(acao: AcaoSessao) {
      estado = reduzirSessao(estado, acao, agora(), contexto())
      avisar()
    },
    reiniciar() {
      estado = ESTADO_INICIAL
      avisar()
    },
    assinar(o: Ouvinte) {
      ouvintes.add(o)
      return () => ouvintes.delete(o)
    },
  }
}

export const sessaoStore = criarStore()
