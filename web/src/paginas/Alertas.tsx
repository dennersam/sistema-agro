import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAgora, getAlertas, getGateways, getLeituras, getMapasAuxiliares } from '../api'
import { useConsulta } from '../estado/sessao'
import { formatarDiaHora, formatarHaQuanto, formatarHora, formatarNumero } from '../domain/formatos'
import { NOME_CURTO_CATEGORIA, ROTULO_GRAVIDADE, ROTULO_STATUS_ALERTA, ROTULO_TIPO_ALERTA } from '../domain/rotulos'
import type { Alerta, ChaveDadoAlerta, Gravidade, StatusAlerta, TipoAlerta } from '../domain/tipos'
import { AcoesAlerta } from '../ui/AcoesAlerta'
import { Cabecalho } from '../ui/Cabecalho'
import { EstadoVazio } from '../ui/EstadoVazio'
import { ICONE_TIPO, Selo, SeloGravidade, SeloTipo, TOM_TIPO } from '../ui/Selo'

const ABAS: StatusAlerta[] = ['aberto', 'em_tratamento', 'resolvido', 'descartado']
const ROTULO_ABA: Record<StatusAlerta, string> = {
  aberto: 'Abertos',
  em_tratamento: 'Em tratamento',
  resolvido: 'Resolvidos',
  descartado: 'Descartados',
}

const ROTULO_DADO: Record<ChaveDadoAlerta, [string, (v: number) => string]> = {
  temperaturaMax: ['Temperatura máxima', (v) => `${formatarNumero(v, 1)} °C`],
  temperaturaMedia: ['Temperatura média no período', (v) => `${formatarNumero(v, 1)} °C`],
  horasAcima: ['Horas acima de 39,5 °C', (v) => `${v} h`],
  razaoAtividade: ['Atividade em relação ao normal', (v) => `${formatarNumero(v, 1)}×`],
  pctHorasAltas: ['Horas com atividade alta na janela', (v) => `${v}%`],
  ruminacaoPct: ['Ruminação em relação ao normal', (v) => `${v}%`],
  atividadePct: ['Atividade em relação ao normal', (v) => `${v}%`],
  horasParaParto: ['Horas até o parto previsto', (v) => `${v} h`],
  animaisSemDados: ['Animais sem dados', (v) => formatarNumero(v)],
  horasSemComunicacao: ['Horas sem comunicação', (v) => `${formatarNumero(v, 1)} h`],
}

const METRICA: Partial<Record<TipoAlerta, { campo: 'temperatura' | 'atividade' | 'ruminacao'; rotulo: string; cor: string; ref?: number }>> = {
  febre: { campo: 'temperatura', rotulo: 'Temperatura nas últimas 24 h (°C)', cor: 'var(--cor-grave)', ref: 39.5 },
  cio: { campo: 'atividade', rotulo: 'Atividade nas últimas 24 h', cor: 'var(--cor-cio)' },
  claudicacao: { campo: 'atividade', rotulo: 'Atividade nas últimas 24 h', cor: 'var(--cor-atencao)' },
  queda_ruminacao: { campo: 'ruminacao', rotulo: 'Ruminação nas últimas 24 h (min/h)', cor: 'var(--cor-grafico-1)' },
}

const COR_ICONE: Record<string, string> = {
  grave: 'text-grave',
  cio: 'text-cio',
  atencao: 'text-atencao',
  ok: 'text-ok',
  info: 'text-info',
  neutro: 'text-suave',
}

function Detalhe({ alerta, titulo, agora }: { alerta: Alerta; titulo: string; agora: Date }) {
  const metrica = METRICA[alerta.tipo]
  const { dados: leituras } = useConsulta(
    async () => (alerta.animalId && metrica ? getLeituras(alerta.animalId, 1) : []),
    [alerta.id],
  )
  return (
    <section className="cartao flex flex-col gap-4 p-5" aria-label="Detalhe do alerta">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <SeloTipo tipo={alerta.tipo} />
          <SeloGravidade gravidade={alerta.gravidade} />
          <Selo>{ROTULO_STATUS_ALERTA[alerta.status]}</Selo>
        </div>
        <h2 className="mt-2 text-xl font-semibold">{titulo}</h2>
        <p className="text-sm text-suave">
          Desde {formatarDiaHora(alerta.inicio)} ({formatarHaQuanto(alerta.inicio, agora)})
        </p>
      </div>

      <p>{alerta.resumo}</p>

      {alerta.janelaInseminacao && (
        <div className="rounded-lg bg-cio-suave p-3 text-cio">
          <div className="text-sm font-semibold">Janela de inseminação</div>
          <div className="text-lg font-bold">
            {formatarDiaHora(alerta.janelaInseminacao.de)} até {formatarHora(alerta.janelaInseminacao.ate)}
          </div>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3">
        {(Object.entries(alerta.dados) as [ChaveDadoAlerta, number][]).map(([chave, valor]) => (
          <div key={chave} className="rounded-lg bg-superficie-2 p-3">
            <dt className="text-xs text-suave">{ROTULO_DADO[chave][0]}</dt>
            <dd className="text-lg font-semibold">{ROTULO_DADO[chave][1](valor)}</dd>
          </div>
        ))}
      </dl>

      {metrica && leituras && leituras.length > 0 && (
        <div>
          <p className="mb-1 text-sm text-suave">{metrica.rotulo}</p>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leituras.map((l) => ({ t: l.data.getTime(), v: l[metrica.campo] }))} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--cor-borda)" strokeDasharray="3 3" />
                <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={(t: number) => formatarHora(new Date(t))} stroke="var(--cor-texto-suave)" fontSize={11} minTickGap={30} />
                <YAxis stroke="var(--cor-texto-suave)" fontSize={11} width={40} domain={metrica.campo === 'temperatura' ? [37.8, 40.6] : ['auto', 'auto']} />
                {metrica.ref && <ReferenceLine y={metrica.ref} stroke="var(--cor-grave)" strokeDasharray="4 4" />}
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--cor-superficie)', border: '1px solid var(--cor-borda)', borderRadius: 8, color: 'var(--cor-texto)', fontSize: 12 }}
                  labelFormatter={(t) => formatarDiaHora(new Date(Number(t)))}
                  formatter={(v) => [formatarNumero(Number(v), metrica.campo === 'temperatura' ? 1 : 0), '']}
                />
                <Area type="monotone" dataKey="v" stroke={metrica.cor} fill={metrica.cor} fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <p className="font-medium text-primaria">→ {alerta.recomendacao}</p>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-4">
        <AcoesAlerta alerta={alerta} />
        {alerta.animalId ? (
          <Link to={`/animais/${alerta.animalId}`} className="text-sm text-primaria hover:underline">
            Abrir ficha do animal
          </Link>
        ) : (
          <Link to="/dispositivos" className="text-sm text-primaria hover:underline">
            Ver dispositivos
          </Link>
        )}
      </div>
    </section>
  )
}

export function Alertas() {
  const [params, setParams] = useSearchParams()
  const agora = getAgora()
  const tipo = (params.get('tipo') as TipoAlerta) || undefined
  const gravidade = (params.get('gravidade') as Gravidade) || undefined
  const status = (params.get('status') as StatusAlerta) || 'aberto'
  const [selecionado, setSelecionado] = useState<string>()

  const { dados: todos } = useConsulta(() => getAlertas({ tipo, gravidade }), [tipo, gravidade])
  const { dados: aux } = useConsulta(() => getMapasAuxiliares(), [])
  const { dados: gateways } = useConsulta(() => getGateways(), [])

  const daAba = useMemo(() => (todos ?? []).filter((a) => a.status === status), [todos, status])
  const contagem = (s: StatusAlerta) => (todos ?? []).filter((a) => a.status === s).length
  const atual = daAba.find((a) => a.id === selecionado) ?? daAba[0]

  useEffect(() => {
    if (atual && atual.id !== selecionado) setSelecionado(atual.id)
  }, [atual, selecionado])

  const titulo = (a: Alerta) => {
    if (a.animalId) {
      const animal = aux?.animais.get(a.animalId)
      return animal ? `${NOME_CURTO_CATEGORIA[animal.categoria]} ${animal.brinco}${animal.nome ? ` · ${animal.nome}` : ''}` : 'Animal'
    }
    return gateways?.find((g) => g.id === a.gatewayId)?.nome ?? 'Gateway'
  }

  const mudar = (chave: string, valor: string) => {
    const novo = new URLSearchParams(params)
    if (valor) novo.set(chave, valor)
    else novo.delete(chave)
    setParams(novo, { replace: true })
  }

  return (
    <div>
      <Cabecalho
        titulo="Alertas"
        subtitulo="Um caso por animal: os episódios repetidos ficam agrupados."
        acoes={
          <>
            <select className="campo" aria-label="Filtrar por tipo" value={tipo ?? ''} onChange={(e) => mudar('tipo', e.target.value)}>
              <option value="">Todos os tipos</option>
              {(Object.keys(ROTULO_TIPO_ALERTA) as TipoAlerta[]).map((t) => (
                <option key={t} value={t}>
                  {ROTULO_TIPO_ALERTA[t]}
                </option>
              ))}
            </select>
            <select className="campo" aria-label="Filtrar por gravidade" value={gravidade ?? ''} onChange={(e) => mudar('gravidade', e.target.value)}>
              <option value="">Todas as gravidades</option>
              {(['alta', 'media', 'baixa'] as Gravidade[]).map((g) => (
                <option key={g} value={g}>
                  {ROTULO_GRAVIDADE[g]}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-borda" role="tablist">
        {ABAS.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={status === s}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap ${
              status === s ? 'border-primaria text-primaria' : 'border-transparent text-suave hover:text-texto'
            }`}
            onClick={() => mudar('status', s === 'aberto' ? '' : s)}
          >
            {ROTULO_ABA[s]}
            <span className="rounded-full bg-superficie-2 px-2 py-0.5 text-xs">{contagem(s)}</span>
          </button>
        ))}
      </div>

      {todos && daAba.length === 0 ? (
        <div className="cartao">
          <EstadoVazio titulo={`Nenhum alerta em "${ROTULO_ABA[status]}"`} texto="Mude a aba ou os filtros para ver outros casos." />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-5">
          <ul className="flex flex-col gap-2 lg:col-span-2" aria-label="Lista de alertas">
            {daAba.map((a) => {
              const Icone = ICONE_TIPO[a.tipo]
              const ativo = atual?.id === a.id
              return (
                <li
                  key={a.id}
                  className={`cartao flex cursor-pointer gap-3 p-3 transition ${ativo ? 'ring-2 ring-[var(--cor-primaria)]' : 'hover:bg-superficie-2'}`}
                  onClick={() => setSelecionado(a.id)}
                >
                  <Icone size={20} className={`mt-0.5 shrink-0 ${COR_ICONE[TOM_TIPO[a.tipo]]}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{titulo(a)}</span>
                      <SeloGravidade gravidade={a.gravidade} />
                    </div>
                    <div className="text-xs text-suave">
                      {ROTULO_TIPO_ALERTA[a.tipo]} · {formatarHaQuanto(a.inicio, agora)}
                      {a.episodios > 1 && ` · ${a.episodios} episódios`}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="lg:col-span-3">{atual && <Detalhe key={atual.id} alerta={atual} titulo={titulo(atual)} agora={agora} />}</div>
        </div>
      )}
    </div>
  )
}
