import { useMemo, useState } from 'react'
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Leitura } from '../domain/tipos'
import { formatarData, formatarDiaHora, formatarHora, formatarNumero } from '../domain/formatos'

const estiloTooltip = {
  backgroundColor: 'var(--cor-superficie)',
  border: '1px solid var(--cor-borda)',
  borderRadius: 8,
  color: 'var(--cor-texto)',
  fontSize: 12,
}

const HORA = 3_600_000

interface Ponto {
  t: number
  temperatura: number
  atividade: number
  ruminacao: number
  base: number
}

/** Gráficos de temperatura, atividade (com linha de base do próprio animal) e ruminação. */
export function GraficoSensores({ leituras, producaoLeite }: { leituras: Leitura[]; producaoLeite?: { data: Date; litros: number }[] }) {
  const [periodo, setPeriodo] = useState<1 | 7>(1)

  const pontos = useMemo<Ponto[]>(() => {
    if (!leituras.length) return []
    const fim = leituras[leituras.length - 1].data.getTime()
    // linha de base: média da mesma hora do dia nos 7 dias anteriores a cada ponto
    const porHora = new Map<number, Leitura[]>()
    for (const l of leituras) porHora.set(l.data.getHours(), [...(porHora.get(l.data.getHours()) ?? []), l])
    const base = (l: Leitura) => {
      const t = l.data.getTime()
      const ant = (porHora.get(l.data.getHours()) ?? []).filter((x) => x.data.getTime() < t - 20 * HORA && x.data.getTime() >= t - 8 * 24 * HORA)
      return ant.length ? ant.reduce((s, x) => s + x.atividade, 0) / ant.length : l.atividade
    }
    return leituras
      .filter((l) => l.data.getTime() > fim - periodo * 24 * HORA)
      .map((l) => ({ t: l.data.getTime(), temperatura: l.temperatura, atividade: l.atividade, ruminacao: l.ruminacao, base: Math.round(base(l)) }))
  }, [leituras, periodo])

  const rotuloX = (t: number) => (periodo === 1 ? formatarHora(new Date(t)) : formatarData(new Date(t)).slice(0, 5))
  const eixoX = (
    <XAxis
      dataKey="t"
      type="number"
      scale="time"
      domain={['dataMin', 'dataMax']}
      tickFormatter={rotuloX}
      stroke="var(--cor-texto-suave)"
      fontSize={11}
      minTickGap={30}
    />
  )
  const tooltip = (unidade: string, casas = 0) => (
    <Tooltip
      contentStyle={estiloTooltip}
      labelFormatter={(t) => formatarDiaHora(new Date(Number(t)))}
      formatter={(v, nome) => [`${formatarNumero(Number(v), casas)}${unidade}`, nome]}
    />
  )
  const grade = <CartesianGrid stroke="var(--cor-borda)" strokeDasharray="3 3" />

  if (!leituras.length) {
    return <p className="text-sm text-suave">Sem leituras de sensor para este animal no período.</p>
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Sensores</h2>
        <div className="flex rounded-lg border border-borda p-0.5 text-sm" role="group" aria-label="Período">
          {([1, 7] as const).map((p) => (
            <button
              key={p}
              className={`rounded-md px-3 py-1 ${periodo === p ? 'bg-primaria text-primaria-texto' : 'text-suave'}`}
              onClick={() => setPeriodo(p)}
            >
              {p === 1 ? '24 horas' : '7 dias'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm text-suave">Temperatura (°C) · faixa normal sombreada</p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={pontos} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              {grade}
              {eixoX}
              <YAxis domain={[37.8, 40.6]} stroke="var(--cor-texto-suave)" fontSize={11} width={40} tickFormatter={(v: number) => formatarNumero(v, 1)} />
              <ReferenceArea y1={38.5} y2={39.2} fill="var(--cor-ok)" fillOpacity={0.12} />
              <ReferenceLine y={39.5} stroke="var(--cor-grave)" strokeDasharray="4 4" />
              {tooltip(' °C', 1)}
              <Line type="monotone" dataKey="temperatura" name="Temperatura" stroke="var(--cor-grave)" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm text-suave">Atividade · linha tracejada = normal deste animal</p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={pontos} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              {grade}
              {eixoX}
              <YAxis stroke="var(--cor-texto-suave)" fontSize={11} width={40} />
              {tooltip('')}
              <Area type="monotone" dataKey="atividade" name="Atividade" stroke="var(--cor-grafico-2)" fill="var(--cor-grafico-2)" fillOpacity={0.18} strokeWidth={2} />
              <Line type="monotone" dataKey="base" name="Normal" stroke="var(--cor-texto-suave)" strokeDasharray="5 4" dot={false} strokeWidth={1.5} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm text-suave">Ruminação (minutos por hora)</p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={pontos} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              {grade}
              {eixoX}
              <YAxis stroke="var(--cor-texto-suave)" fontSize={11} width={40} />
              {tooltip(' min')}
              <Area type="monotone" dataKey="ruminacao" name="Ruminação" stroke="var(--cor-grafico-1)" fill="var(--cor-grafico-1)" fillOpacity={0.18} strokeWidth={2} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {producaoLeite && producaoLeite.length > 0 && (
        <div>
          <p className="mb-1 text-sm text-suave">Produção de leite (L/dia, últimos {producaoLeite.length} dias)</p>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={producaoLeite.map((p) => ({ dia: formatarData(p.data).slice(0, 5), litros: p.litros }))}
                margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
              >
                {grade}
                <XAxis dataKey="dia" stroke="var(--cor-texto-suave)" fontSize={11} />
                <YAxis stroke="var(--cor-texto-suave)" fontSize={11} width={40} />
                <Tooltip contentStyle={estiloTooltip} formatter={(v) => [`${formatarNumero(Number(v), 1)} L`, 'Leite']} cursor={{ fill: 'var(--cor-superficie-2)' }} />
                <Bar dataKey="litros" fill="var(--cor-grafico-3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
