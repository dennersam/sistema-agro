import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Milk, Radio, Scale, SlidersHorizontal, TrendingUp } from 'lucide-react'
import { getAgora, getIndicadores } from '../api'
import { useConsulta } from '../estado/sessao'
import { usePreferencias } from '../estado/PreferenciasContext'
import { formatarData, formatarNumero } from '../domain/formatos'
import { ROTULO_CATEGORIA, ROTULO_TIPO_ALERTA } from '../domain/rotulos'
import { BLOCOS_INICIO_DONO, type BlocoInicioDono, type Categoria, type TipoAlerta } from '../domain/tipos'
import { Cabecalho } from '../ui/Cabecalho'
import { CartaoKpi } from '../ui/CartaoKpi'
import { Dialogo } from '../ui/Dialogo'
import { IconeBovino } from '../ui/IconeBovino'
import { ICONE_TIPO, TOM_TIPO } from '../ui/Selo'

const ORDEM_CATEGORIAS: Categoria[] = [
  'bezerra',
  'bezerro',
  'novilha',
  'garrote',
  'boi',
  'touro',
  'matriz_corte',
  'vaca_lactacao',
  'vaca_seca',
]

const ROTULO_BLOCO: Record<BlocoInicioDono, string> = {
  indicadores: 'Indicadores principais',
  evolucao: 'Evolução em 12 meses',
  categorias: 'Rebanho por categoria',
  alertas: 'Alertas abertos',
}

const COR_TOM: Record<string, string> = {
  grave: 'text-grave',
  cio: 'text-cio',
  atencao: 'text-atencao',
  ok: 'text-ok',
  info: 'text-info',
  neutro: 'text-suave',
}

const estiloTooltip = {
  backgroundColor: 'var(--cor-superficie)',
  border: '1px solid var(--cor-borda)',
  borderRadius: 8,
  color: 'var(--cor-texto)',
}

export function InicioDono() {
  const { preferencias, atualizar } = usePreferencias()
  const [personalizar, setPersonalizar] = useState(false)
  const { dados: ind } = useConsulta(() => getIndicadores(), [])
  const visiveis = new Set(preferencias.inicioDono.blocosVisiveis)
  const agora = getAgora()

  if (!ind) return <p className="text-suave">Carregando…</p>

  const categorias = ORDEM_CATEGORIAS.filter((c) => ind.porCategoria[c]).map((c) => ({
    nome: ROTULO_CATEGORIA[c],
    animais: ind.porCategoria[c],
  }))
  const alertas = (Object.entries(ind.alertasAbertosPorTipo) as [TipoAlerta, number][]).filter(([, n]) => n > 0)
  const totalAlertas = alertas.reduce((s, [, n]) => s + n, 0)

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho
        titulo="Visão da fazenda"
        subtitulo={`Fazenda Boa Vista · atualizado em ${formatarData(agora)}`}
        acoes={
          <button className="botao" onClick={() => setPersonalizar(true)}>
            <SlidersHorizontal size={16} /> Personalizar painel
          </button>
        }
      />

      {visiveis.has('indicadores') && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" aria-label="Indicadores principais">
          <CartaoKpi
            titulo="Animais no rebanho"
            valor={formatarNumero(ind.totalAnimais)}
            detalhe={`${formatarNumero(ind.porAptidao.corte)} corte · ${formatarNumero(ind.porAptidao.leite)} leite`}
            icone={IconeBovino as never}
          />
          <CartaoKpi titulo="Taxa de prenhez" valor={`${ind.taxaPrenhezPct}%`} detalhe="fêmeas em idade reprodutiva" icone={TrendingUp} />
          <CartaoKpi titulo="GMD médio" valor={`${formatarNumero(ind.gmdMedioKg, 2)} kg`} detalhe="recria e terminação (corte)" icone={Scale} />
          <CartaoKpi
            titulo="Leite por vaca/dia"
            valor={`${formatarNumero(ind.leiteMedioLVacaDia, 1)} L`}
            detalhe={`${formatarNumero(ind.leiteTotalLDia)} L/dia · ${ind.vacasLactacao} vacas em lactação`}
            icone={Milk}
          />
          <CartaoKpi
            titulo="Sensores online"
            valor={`${formatarNumero(ind.sensoresOnlinePct, 1)}%`}
            detalhe={ind.sensoresOnlinePct < 95 ? 'um gateway está fora do ar' : 'todos os gateways ativos'}
            icone={Radio}
          />
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {visiveis.has('evolucao') && (
          <section className="cartao p-4 lg:col-span-2">
            <h2 className="mb-3 font-semibold">Evolução em 12 meses</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ind.evolucaoMensal} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="var(--cor-borda)" strokeDasharray="3 3" />
                  <XAxis dataKey="mes" stroke="var(--cor-texto-suave)" fontSize={12} />
                  <YAxis yAxisId="animais" stroke="var(--cor-texto-suave)" fontSize={12} width={45} domain={['dataMin - 40', 'dataMax + 20']} />
                  <YAxis
                    yAxisId="leite"
                    orientation="right"
                    stroke="var(--cor-texto-suave)"
                    fontSize={12}
                    width={55}
                    tickFormatter={(v: number) => `${formatarNumero(v / 1000)} mil`}
                  />
                  <Tooltip
                    contentStyle={estiloTooltip}
                    formatter={(v, nome) => (nome === 'Leite (L/mês)' ? `${formatarNumero(Number(v))} L` : formatarNumero(Number(v)))}
                  />
                  <Legend />
                  <Line yAxisId="animais" type="monotone" dataKey="animais" name="Animais" stroke="var(--cor-grafico-1)" strokeWidth={2.5} dot={false} />
                  <Line yAxisId="leite" type="monotone" dataKey="leiteL" name="Leite (L/mês)" stroke="var(--cor-grafico-3)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {visiveis.has('alertas') && (
          <section className="cartao flex flex-col p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Alertas abertos</h2>
              <span className="text-2xl font-bold">{totalAlertas}</span>
            </div>
            <ul className="flex flex-col divide-y divide-[var(--cor-borda)]">
              {alertas.map(([tipo, n]) => {
                const Icone = ICONE_TIPO[tipo]
                return (
                  <li key={tipo}>
                    <Link to={`/alertas?tipo=${tipo}`} className="flex items-center gap-3 py-2.5 hover:text-primaria">
                      <Icone size={18} className={COR_TOM[TOM_TIPO[tipo]]} aria-hidden />
                      <span className="flex-1 text-sm">{ROTULO_TIPO_ALERTA[tipo]}</span>
                      <span className="font-semibold">{n}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <Link to="/alertas" className="botao mt-auto justify-center">
              Ver todos os alertas
            </Link>
          </section>
        )}

        {visiveis.has('categorias') && (
          <section className="cartao p-4 lg:col-span-3">
            <h2 className="mb-3 font-semibold">Rebanho por categoria</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categorias} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="var(--cor-borda)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="nome" stroke="var(--cor-texto-suave)" fontSize={12} interval={0} />
                  <YAxis stroke="var(--cor-texto-suave)" fontSize={12} width={40} />
                  <Tooltip contentStyle={estiloTooltip} cursor={{ fill: 'var(--cor-superficie-2)' }} />
                  <Bar dataKey="animais" name="Animais" fill="var(--cor-grafico-1)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}
      </div>

      <Dialogo
        titulo="Personalizar painel"
        aberto={personalizar}
        aoFechar={() => setPersonalizar(false)}
        rodape={
          <button className="botao botao-primario" onClick={() => setPersonalizar(false)}>
            Fechar
          </button>
        }
      >
        <div className="flex flex-col gap-2 text-sm">
          {BLOCOS_INICIO_DONO.map((bloco) => (
            <label key={bloco} className="flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--cor-primaria)]"
                checked={visiveis.has(bloco)}
                onChange={() => {
                  const novos = visiveis.has(bloco)
                    ? preferencias.inicioDono.blocosVisiveis.filter((b) => b !== bloco)
                    : [...preferencias.inicioDono.blocosVisiveis, bloco]
                  atualizar({ inicioDono: { blocosVisiveis: novos } })
                }}
              />
              {ROTULO_BLOCO[bloco]}
            </label>
          ))}
        </div>
      </Dialogo>
    </div>
  )
}
