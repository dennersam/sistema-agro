const HORA = 3_600_000
const DIA = 24 * HORA

const doisDigitos = (n: number) => String(n).padStart(2, '0')

export function formatarData(d: Date): string {
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`
}

export function formatarHora(d: Date): string {
  return `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`
}

export function formatarDataHora(d: Date): string {
  return `${formatarData(d)} ${formatarHora(d)}`
}

/** Data curta para gráficos e listas: "10/11 09:00" */
export function formatarDiaHora(d: Date): string {
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)} ${formatarHora(d)}`
}

export function formatarNumero(n: number, casas = 0): string {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(n)
}

export function formatarHaQuanto(d: Date, agora: Date): string {
  const ms = agora.getTime() - d.getTime()
  if (ms < HORA) return `há ${Math.max(1, Math.round(ms / 60_000))} min`
  if (ms < 48 * HORA) return `há ${Math.floor(ms / HORA)} h`
  return `há ${Math.floor(ms / DIA)} dias`
}

/** "em 10 h", "em 3 dias" */
export function formatarDaquiA(d: Date, agora: Date): string {
  const ms = d.getTime() - agora.getTime()
  if (ms <= 0) return 'agora'
  if (ms < HORA) return `em ${Math.round(ms / 60_000)} min`
  if (ms < 48 * HORA) return `em ${Math.round(ms / HORA)} h`
  return `em ${Math.round(ms / DIA)} dias`
}

export function idadeEmMeses(nascimento: Date, agora: Date): number {
  return (agora.getTime() - nascimento.getTime()) / (30.44 * DIA)
}

export function formatarIdade(nascimento: Date, agora: Date): string {
  const meses = Math.floor(idadeEmMeses(nascimento, agora))
  if (meses < 1) return `${Math.max(0, Math.floor((agora.getTime() - nascimento.getTime()) / DIA))} dias`
  if (meses < 24) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`
  const anos = Math.floor(meses / 12)
  const resto = meses % 12
  return resto ? `${anos} anos e ${resto} ${resto === 1 ? 'mês' : 'meses'}` : `${anos} anos`
}
