// Tipos do domínio do Sistema Agro.
// São também o contrato da futura API REST (ASP.NET Core): as telas só conhecem estes tipos.

export type Perfil = 'dono' | 'veterinario'
export type Tema = 'claro' | 'escuro'

export type Aptidao = 'corte' | 'leite'
export type Sexo = 'F' | 'M'

export type Categoria =
  | 'bezerro'
  | 'bezerra'
  | 'novilha'
  | 'garrote'
  | 'boi'
  | 'touro'
  | 'vaca_lactacao'
  | 'vaca_seca'
  | 'matriz_corte'

export type EstadoSaude = 'saudavel' | 'observacao' | 'em_tratamento'

export type EstadoReprodutivo =
  | 'nao_aplicavel'
  | 'vazia'
  | 'inseminada'
  | 'prenhe'
  | 'recem_parida'

export type Gravidade = 'alta' | 'media' | 'baixa'

export interface Animal {
  id: string
  brinco: string
  nome?: string
  aptidao: Aptidao
  sexo: Sexo
  raca: string
  nascimento: Date
  categoria: Categoria
  loteId: string
  piqueteId: string
  maeBrinco?: string
  paiCodigo?: string
  pesoKg: number
  estadoSaude: EstadoSaude
  estadoReprodutivo: EstadoReprodutivo
  dataInseminacao?: Date
  partoPrevisto?: Date
  producaoLeiteLDia?: number
  sensorIds: string[]
}

export interface Lote {
  id: string
  nome: string
  aptidao: Aptidao
  piqueteId: string
}

export interface Piquete {
  id: string
  nome: string
  areaHa: number
  gatewayId: string
  /** posição esquemática no mapa, 0–100 */
  x: number
  y: number
}

export type Conexao = '4G' | 'satelite' | 'fibra'

export interface Gateway {
  id: string
  nome: string
  piqueteId: string
  ultimaComunicacao: Date
  conexao: Conexao
}

export type TipoSensor = 'bolus' | 'coleira' | 'brinco'

export interface Sensor {
  id: string
  tipo: TipoSensor
  animalId: string
  gatewayId: string
  bateriaPct: number
  sinalDbm: number
  ultimaComunicacao: Date
}

export type TipoEvento =
  | 'nascimento'
  | 'pesagem'
  | 'vacina'
  | 'tratamento'
  | 'cio'
  | 'inseminacao'
  | 'diagnostico_prenhez'
  | 'parto'
  | 'mudanca_lote'
  | 'alerta'

export interface EventoVida {
  id: string
  animalId: string
  tipo: TipoEvento
  data: Date
  descricao: string
  detalhes?: Record<string, string>
}

export type TipoTarefa = 'vacina' | 'diagnostico_prenhez' | 'checagem_pos_parto' | 'fim_carencia'

export interface Tarefa {
  id: string
  animalId: string
  tipo: TipoTarefa
  vencimento: Date
  descricao: string
  concluida: boolean
}

export interface Fazenda {
  nome: string
  agora: Date
  animais: Animal[]
  lotes: Lote[]
  piquetes: Piquete[]
  gateways: Gateway[]
  sensores: Sensor[]
  eventos: EventoVida[]
  tarefas: Tarefa[]
}

/** Uma leitura por hora, já agregada. Ruminação em minutos dentro da hora. */
export interface Leitura {
  data: Date
  temperatura: number
  atividade: number
  ruminacao: number
}

export type Metrica = 'temperatura' | 'atividade' | 'ruminacao'

export type TipoAlerta =
  | 'febre'
  | 'cio'
  | 'parto_iminente'
  | 'queda_ruminacao'
  | 'claudicacao'
  | 'gateway_offline'

export type StatusAlerta = 'aberto' | 'em_tratamento' | 'resolvido' | 'descartado'

/** Chaves usadas em Alerta.dados */
export type ChaveDadoAlerta =
  | 'temperaturaMax'
  | 'temperaturaMedia'
  | 'horasAcima'
  | 'razaoAtividade'
  | 'pctHorasAltas'
  | 'ruminacaoPct'
  | 'atividadePct'
  | 'horasParaParto'
  | 'animaisSemDados'
  | 'horasSemComunicacao'

export interface Alerta {
  id: string
  tipo: TipoAlerta
  gravidade: Gravidade
  animalId?: string
  gatewayId?: string
  inicio: Date
  ultimaOcorrencia: Date
  episodios: number
  resumo: string
  recomendacao: string
  status: StatusAlerta
  janelaInseminacao?: { de: Date; ate: Date }
  dados: Partial<Record<ChaveDadoAlerta, number>>
}

export type TipoItemDia = TipoAlerta | TipoTarefa

export const TIPOS_ITEM_DIA: TipoItemDia[] = [
  'febre',
  'cio',
  'parto_iminente',
  'queda_ruminacao',
  'claudicacao',
  'gateway_offline',
  'vacina',
  'diagnostico_prenhez',
  'checagem_pos_parto',
  'fim_carencia',
]

export interface ItemDia {
  id: string
  origem: 'alerta' | 'tarefa'
  tipo: TipoItemDia
  gravidade: Gravidade
  animalId?: string
  titulo: string
  motivo: string
  recomendacao: string
  desde: Date
  loteNome?: string
}

export interface ConfigListaVet {
  tiposAtivos: TipoItemDia[]
  gravidadeMinima: Gravidade
}

export type BlocoInicioDono = 'indicadores' | 'evolucao' | 'categorias' | 'alertas'

export const BLOCOS_INICIO_DONO: BlocoInicioDono[] = ['indicadores', 'evolucao', 'categorias', 'alertas']

export interface ConfigInicioDono {
  blocosVisiveis: BlocoInicioDono[]
}

export interface Preferencias {
  perfil: Perfil | null
  tema: Tema
  listaVet: ConfigListaVet
  inicioDono: ConfigInicioDono
}

export interface Pagina<T> {
  itens: T[]
  total: number
  pagina: number
  tamanho: number
}
