import type {
  Categoria,
  EstadoReprodutivo,
  EstadoSaude,
  Gravidade,
  StatusAlerta,
  TipoAlerta,
  TipoEvento,
  TipoItemDia,
  TipoSensor,
  TipoTarefa,
} from './tipos'

export const ROTULO_CATEGORIA: Record<Categoria, string> = {
  bezerro: 'Bezerro',
  bezerra: 'Bezerra',
  novilha: 'Novilha',
  garrote: 'Garrote',
  boi: 'Boi',
  touro: 'Touro',
  vaca_lactacao: 'Vaca em lactação',
  vaca_seca: 'Vaca seca',
  matriz_corte: 'Matriz',
}

/** Nome curto usado em títulos: "Vaca 4521", "Novilha 7782". */
export const NOME_CURTO_CATEGORIA: Record<Categoria, string> = {
  bezerro: 'Bezerro',
  bezerra: 'Bezerra',
  novilha: 'Novilha',
  garrote: 'Garrote',
  boi: 'Boi',
  touro: 'Touro',
  vaca_lactacao: 'Vaca',
  vaca_seca: 'Vaca',
  matriz_corte: 'Matriz',
}

export const ROTULO_ESTADO_SAUDE: Record<EstadoSaude, string> = {
  saudavel: 'Saudável',
  observacao: 'Em observação',
  em_tratamento: 'Em tratamento',
}

export const ROTULO_ESTADO_REPRODUTIVO: Record<EstadoReprodutivo, string> = {
  nao_aplicavel: '—',
  vazia: 'Vazia',
  inseminada: 'Inseminada',
  prenhe: 'Prenhe',
  recem_parida: 'Recém-parida',
}

export const ROTULO_TIPO_ALERTA: Record<TipoAlerta, string> = {
  febre: 'Febre',
  cio: 'Cio',
  parto_iminente: 'Parto previsto',
  queda_ruminacao: 'Queda de ruminação',
  claudicacao: 'Possível claudicação',
  gateway_offline: 'Gateway fora do ar',
}

export const ROTULO_TIPO_TAREFA: Record<TipoTarefa, string> = {
  vacina: 'Vacina',
  diagnostico_prenhez: 'Diagnóstico de prenhez',
  checagem_pos_parto: 'Checagem pós-parto',
  fim_carencia: 'Fim de carência',
}

export const ROTULO_TIPO_ITEM: Record<TipoItemDia, string> = { ...ROTULO_TIPO_ALERTA, ...ROTULO_TIPO_TAREFA }

export const ROTULO_GRAVIDADE: Record<Gravidade, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' }

export const ROTULO_STATUS_ALERTA: Record<StatusAlerta, string> = {
  aberto: 'Aberto',
  em_tratamento: 'Em tratamento',
  resolvido: 'Resolvido',
  descartado: 'Descartado',
}

export const ROTULO_TIPO_EVENTO: Record<TipoEvento, string> = {
  nascimento: 'Nascimento',
  pesagem: 'Pesagem',
  vacina: 'Vacina',
  tratamento: 'Tratamento',
  cio: 'Cio',
  inseminacao: 'Inseminação',
  diagnostico_prenhez: 'Diagnóstico de prenhez',
  parto: 'Parto',
  mudanca_lote: 'Mudança de lote',
  alerta: 'Alerta',
}

export const ROTULO_TIPO_SENSOR: Record<TipoSensor, string> = {
  bolus: 'Bolus ruminal',
  coleira: 'Coleira',
  brinco: 'Brinco eletrônico',
}

export const RECOMENDACAO_TAREFA: Record<TipoTarefa, string> = {
  vacina: 'Aplicar a vacina e registrar o lote do produto.',
  diagnostico_prenhez: 'Fazer o ultrassom ou toque e registrar o resultado.',
  checagem_pos_parto: 'Avaliar útero, temperatura e apetite da vaca.',
  fim_carencia: 'Confirmar o fim da carência e liberar o leite/animal.',
}
