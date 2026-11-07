import type { Alerta, Animal, Fazenda, Gateway, Leitura, Sensor, TipoAlerta } from './tipos'
import { formatarDiaHora, formatarDaquiA, formatarHora, formatarNumero } from './formatos'

// Regras de detecção. Valores conforme o plano do protótipo e a visão do sistema
// (linha de base individual, persistência, um alerta por animal por tipo).

const HORA = 3_600_000
export const FEBRE_LIMITE_C = 39.5
export const FEBRE_ALTA_C = 40.0
export const FEBRE_HORAS_MIN = 3
export const CIO_JANELA_HORAS = 6
export const CIO_RAZAO_MIN = 1.5
export const CIO_PCT_HORAS_MIN = 0.8
export const CIO_IA_DE_HORAS = 8
export const CIO_IA_ATE_HORAS = 18
export const RUMINACAO_LIMITE = 0.7
export const RUMINACAO_ALTA = 0.5
export const CLAUDICACAO_LIMITE = 0.6
export const GATEWAY_LIMITE_MIN = 30

type Rascunho = Omit<Alerta, 'id' | 'status'>

const ultimas = (leituras: Leitura[], horas: number): Leitura[] => {
  if (!leituras.length) return []
  const fim = leituras[leituras.length - 1].data.getTime()
  return leituras.filter((l) => l.data.getTime() > fim - horas * HORA)
}

const media = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)

export function detectarFebre(leituras: Leitura[]): Rascunho | null {
  const dia = ultimas(leituras, 24)
  const corridas: Leitura[][] = []
  let atual: Leitura[] = []
  for (const l of dia) {
    if (l.temperatura >= FEBRE_LIMITE_C) atual.push(l)
    else if (atual.length) {
      corridas.push(atual)
      atual = []
    }
  }
  if (atual.length) corridas.push(atual)
  const validas = corridas.filter((c) => c.length >= FEBRE_HORAS_MIN)
  if (!validas.length) return null
  const acima = validas.flat()
  const max = Math.max(...acima.map((l) => l.temperatura))
  const med = media(acima.map((l) => l.temperatura))
  const inicio = validas[0][0].data
  return {
    tipo: 'febre',
    gravidade: max >= FEBRE_ALTA_C ? 'alta' : 'media',
    inicio,
    ultimaOcorrencia: acima[acima.length - 1].data,
    episodios: validas.length,
    resumo: `Temperatura de até ${formatarNumero(max, 1)} °C por ${acima.length} h (média ${formatarNumero(med, 1)} °C), desde ${formatarHora(inicio)}.`,
    recomendacao: 'Examinar o animal e medir a temperatura retal.',
    dados: { temperaturaMax: max, temperaturaMedia: Math.round(med * 100) / 100, horasAcima: acima.length },
  }
}

/** Linha de base de atividade por hora do dia, a partir dos 7 dias anteriores às últimas 24 h. */
function linhaDeBaseAtividade(leituras: Leitura[]): Map<number, number> | null {
  if (!leituras.length) return null
  const fim = leituras[leituras.length - 1].data.getTime()
  const base = leituras.filter((l) => {
    const t = l.data.getTime()
    return t <= fim - 24 * HORA && t > fim - 8 * 24 * HORA
  })
  if (base.length < 24 * 3) return null
  const porHora = new Map<number, number[]>()
  for (const l of base) {
    const h = l.data.getHours()
    porHora.set(h, [...(porHora.get(h) ?? []), l.atividade])
  }
  return new Map([...porHora].map(([h, xs]) => [h, media(xs)]))
}

export function detectarCio(leituras: Leitura[]): Rascunho | null {
  const base = linhaDeBaseAtividade(leituras)
  if (!base) return null
  const dia = ultimas(leituras, 24)
  const razoes = dia.map((l) => l.atividade / Math.max(1, base.get(l.data.getHours()) ?? 1))
  for (let i = 0; i + CIO_JANELA_HORAS <= dia.length; i++) {
    const janela = razoes.slice(i, i + CIO_JANELA_HORAS)
    const altas = janela.filter((x) => x >= CIO_RAZAO_MIN).length / janela.length
    if (media(janela) >= CIO_RAZAO_MIN && altas >= CIO_PCT_HORAS_MIN) {
      // início = primeira hora alta do trecho que contém esta janela
      let k = i
      while (k > 0 && razoes[k - 1] >= CIO_RAZAO_MIN) k--
      while (razoes[k] < CIO_RAZAO_MIN) k++
      const inicio = dia[k].data
      let fimTrecho = k
      while (fimTrecho + 1 < razoes.length && razoes[fimTrecho + 1] >= CIO_RAZAO_MIN) fimTrecho++
      const trecho = razoes.slice(k, fimTrecho + 1)
      const de = new Date(inicio.getTime() + CIO_IA_DE_HORAS * HORA)
      const ate = new Date(inicio.getTime() + CIO_IA_ATE_HORAS * HORA)
      const razao = media(trecho)
      return {
        tipo: 'cio',
        gravidade: 'media',
        inicio,
        ultimaOcorrencia: dia[fimTrecho].data,
        episodios: 1,
        resumo: `Atividade ${formatarNumero(razao, 1)}× acima do normal deste animal desde ${formatarHora(inicio)} (${trecho.length} h).`,
        recomendacao: `Inseminar entre ${formatarDiaHora(de)} e ${formatarDiaHora(ate)}.`,
        janelaInseminacao: { de, ate },
        dados: { razaoAtividade: Math.round(razao * 100) / 100, pctHorasAltas: Math.round(altas * 100) },
      }
    }
  }
  return null
}

function somaDiaria(leituras: Leitura[], campo: 'ruminacao' | 'atividade', diaAtras: number): number | null {
  if (!leituras.length) return null
  const fim = leituras[leituras.length - 1].data.getTime()
  const de = fim - (diaAtras + 1) * 24 * HORA
  const ate = fim - diaAtras * 24 * HORA
  const xs = leituras.filter((l) => l.data.getTime() > de && l.data.getTime() <= ate)
  if (xs.length < 20) return null
  return (xs.reduce((s, l) => s + l[campo], 0) / xs.length) * 24
}

function mediaDiaria(leituras: Leitura[], campo: 'ruminacao' | 'atividade', deDia: number, ateDia: number): number | null {
  const somas: number[] = []
  for (let d = deDia; d <= ateDia; d++) {
    const s = somaDiaria(leituras, campo, d)
    if (s !== null) somas.push(s)
  }
  return somas.length >= 3 ? media(somas) : null
}

export function detectarQuedaRuminacao(leituras: Leitura[]): Rascunho | null {
  const hoje = somaDiaria(leituras, 'ruminacao', 0)
  const base = mediaDiaria(leituras, 'ruminacao', 1, 7)
  if (hoje === null || base === null) return null
  const razao = hoje / base
  if (razao > RUMINACAO_LIMITE) return null
  // início: volta no tempo enquanto a ruminação horária estiver baixa
  const mediaHora = base / 24
  let idx = leituras.length - 1
  while (idx > 0 && leituras[idx - 1].ruminacao < mediaHora * 0.8) idx--
  const pct = Math.round(razao * 100)
  return {
    tipo: 'queda_ruminacao',
    gravidade: razao <= RUMINACAO_ALTA ? 'alta' : 'media',
    inicio: leituras[idx].data,
    ultimaOcorrencia: leituras[leituras.length - 1].data,
    episodios: 1,
    resumo: `Ruminação nas últimas 24 h em ${pct}% do normal deste animal (${formatarNumero(hoje / 60, 1)} h contra ${formatarNumero(base / 60, 1)} h por dia).`,
    recomendacao: 'Verificar alimentação e sinais de doença metabólica.',
    dados: { ruminacaoPct: pct },
  }
}

export function detectarClaudicacao(leituras: Leitura[]): Rascunho | null {
  const d0 = somaDiaria(leituras, 'atividade', 0)
  const d1 = somaDiaria(leituras, 'atividade', 1)
  const base = mediaDiaria(leituras, 'atividade', 3, 9)
  if (d0 === null || d1 === null || base === null) return null
  if (d0 >= base * CLAUDICACAO_LIMITE || d1 >= base * CLAUDICACAO_LIMITE) return null
  const pct = Math.round(((d0 + d1) / 2 / base) * 100)
  const fim = leituras[leituras.length - 1].data.getTime()
  return {
    tipo: 'claudicacao',
    gravidade: 'baixa',
    inicio: new Date(fim - 48 * HORA),
    ultimaOcorrencia: new Date(fim),
    episodios: 1,
    resumo: `Atividade em ${pct}% do normal há 2 dias seguidos — possível problema de casco ou locomoção.`,
    recomendacao: 'Inspecionar cascos e locomoção.',
    dados: { atividadePct: pct },
  }
}

export function detectarPartoIminente(animal: Animal, agora: Date): Rascunho | null {
  if (animal.estadoReprodutivo !== 'prenhe' || !animal.partoPrevisto) return null
  const horas = (animal.partoPrevisto.getTime() - agora.getTime()) / HORA
  if (horas <= 0 || horas > 24) return null
  return {
    tipo: 'parto_iminente',
    gravidade: 'media',
    inicio: agora,
    ultimaOcorrencia: agora,
    episodios: 1,
    resumo: `Parto previsto para ${formatarDiaHora(animal.partoPrevisto)} (${formatarDaquiA(animal.partoPrevisto, agora)}).`,
    recomendacao: 'Mover para o piquete maternidade e acompanhar.',
    dados: { horasParaParto: Math.round(horas) },
  }
}

export function detectarGatewaysOffline(gateways: Gateway[], sensores: Sensor[], agora: Date): Rascunho[] {
  return gateways
    .filter((g) => agora.getTime() - g.ultimaComunicacao.getTime() > GATEWAY_LIMITE_MIN * 60_000)
    .map((g) => {
      const animais = new Set(sensores.filter((s) => s.gatewayId === g.id).map((s) => s.animalId)).size
      const horas = (agora.getTime() - g.ultimaComunicacao.getTime()) / HORA
      return {
        tipo: 'gateway_offline' as const,
        gravidade: 'alta' as const,
        gatewayId: g.id,
        inicio: g.ultimaComunicacao,
        ultimaOcorrencia: agora,
        episodios: 1,
        resumo: `${g.nome} sem comunicação há ${formatarNumero(horas, 0)} h. ${animais} animais sem dados.`,
        recomendacao: `Verificar energia e conexão do ${g.nome}. ${animais} animais sem dados.`,
        dados: { animaisSemDados: animais, horasSemComunicacao: Math.round(horas * 10) / 10 },
      }
    })
}

export function idAlerta(tipo: TipoAlerta, alvoId: string): string {
  return `al-${tipo}-${alvoId}`
}

/** Calcula os alertas da fazenda: um por animal por tipo, mais os de gateway. */
export function calcularAlertas(fazenda: Fazenda, leiturasPorAnimal: Map<string, Leitura[]>): Alerta[] {
  const alertas: Alerta[] = []
  const add = (r: Rascunho | null, alvoId: string, animalId?: string) => {
    if (!r) return
    alertas.push({ ...r, id: idAlerta(r.tipo, alvoId), animalId, status: 'aberto' })
  }
  for (const a of fazenda.animais) {
    const l = leiturasPorAnimal.get(a.id) ?? []
    add(detectarFebre(l), a.id, a.id)
    if (a.sexo === 'F' && a.estadoReprodutivo === 'vazia') add(detectarCio(l), a.id, a.id)
    add(detectarQuedaRuminacao(l), a.id, a.id)
    add(detectarClaudicacao(l), a.id, a.id)
    add(detectarPartoIminente(a, fazenda.agora), a.id, a.id)
  }
  for (const g of detectarGatewaysOffline(fazenda.gateways, fazenda.sensores, fazenda.agora)) {
    add(g, g.gatewayId!)
  }
  return alertas
}
