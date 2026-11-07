import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAgora, getAnimais, getGateways, getPiquetes } from '../api'
import { useConsulta } from '../estado/sessao'
import { formatarHaQuanto, formatarNumero } from '../domain/formatos'
import { Cabecalho } from '../ui/Cabecalho'
import { Selo } from '../ui/Selo'

const LIMITE_OFFLINE = 30 * 60_000

/** Mapa esquemático: posição relativa dos piquetes, não é um mapa georreferenciado. */
export function Mapa() {
  const navegar = useNavigate()
  const agora = getAgora()
  const { dados: piquetes } = useConsulta(() => getPiquetes(), [])
  const { dados: gateways } = useConsulta(() => getGateways(), [])
  const { dados: todos } = useConsulta(() => getAnimais({ pagina: 1, tamanho: 100_000 }), [])

  const porPiquete = useMemo(() => {
    const m = new Map<string, number>()
    for (const a of todos?.itens ?? []) m.set(a.piqueteId, (m.get(a.piqueteId) ?? 0) + 1)
    return m
  }, [todos])

  if (!piquetes || !gateways) return <p className="text-suave">Carregando…</p>
  const offline = (id: string) => {
    const g = gateways.find((x) => x.id === id)
    return g ? agora.getTime() - g.ultimaComunicacao.getTime() > LIMITE_OFFLINE : false
  }

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho titulo="Mapa da fazenda" subtitulo="Visão esquemática dos piquetes e da cobertura dos gateways. Clique num piquete para ver os animais." />
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="cartao p-3 lg:col-span-2">
          <svg viewBox="0 0 100 92" className="h-auto w-full" role="img" aria-label="Mapa esquemático da fazenda">
            <rect x="0" y="0" width="100" height="92" rx="2" fill="var(--cor-superficie-2)" />
            {/* cobertura dos gateways */}
            {gateways.map((g) => {
              const p = piquetes.find((x) => x.id === g.piqueteId)!
              return (
                <circle
                  key={`cob-${g.id}`}
                  cx={p.x}
                  cy={p.y}
                  r={22}
                  fill={offline(g.id) ? 'var(--cor-grave)' : 'var(--cor-primaria)'}
                  fillOpacity={0.07}
                  stroke={offline(g.id) ? 'var(--cor-grave)' : 'var(--cor-primaria)'}
                  strokeOpacity={0.3}
                  strokeDasharray="1.5 1.5"
                  strokeWidth={0.3}
                />
              )
            })}
            {piquetes.map((p) => {
              const lado = Math.max(9, Math.min(20, Math.sqrt(p.areaHa) * 1.5))
              const semSinal = offline(p.gatewayId)
              return (
                <g key={p.id} className="cursor-pointer" onClick={() => navegar(`/animais?piquete=${p.id}`)}>
                  <rect
                    x={p.x - lado / 2}
                    y={p.y - lado / 2.6}
                    width={lado}
                    height={lado / 1.3}
                    rx={1.5}
                    fill="var(--cor-superficie)"
                    stroke={semSinal ? 'var(--cor-grave)' : 'var(--cor-primaria)'}
                    strokeWidth={0.4}
                  />
                  <text x={p.x} y={p.y - 0.5} textAnchor="middle" fontSize={2.4} fontWeight={600} fill="var(--cor-texto)">
                    {p.nome}
                  </text>
                  <text x={p.x} y={p.y + 3} textAnchor="middle" fontSize={2.1} fill="var(--cor-texto-suave)">
                    {formatarNumero(porPiquete.get(p.id) ?? 0)} animais · {p.areaHa} ha
                  </text>
                </g>
              )
            })}
            {gateways.map((g) => {
              const p = piquetes.find((x) => x.id === g.piqueteId)!
              return (
                <g key={g.id}>
                  <circle cx={p.x + 6} cy={p.y - 6} r={1.6} fill={offline(g.id) ? 'var(--cor-grave)' : 'var(--cor-ok)'} stroke="var(--cor-superficie)" strokeWidth={0.4} />
                  <title>{g.nome}</title>
                </g>
              )
            })}
          </svg>
          <div className="mt-2 flex flex-wrap gap-4 px-1 text-xs text-suave">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-ok" /> gateway online
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-grave" /> gateway fora do ar
            </span>
            <span>círculo tracejado = área de cobertura aproximada</span>
          </div>
        </section>

        <section className="cartao p-4">
          <h2 className="mb-3 font-semibold">Gateways</h2>
          <ul className="flex flex-col gap-3 text-sm">
            {gateways.map((g) => {
              const fora = offline(g.id)
              const nomesPiquetes = piquetes.filter((p) => p.gatewayId === g.id).map((p) => p.nome)
              const animais = piquetes.filter((p) => p.gatewayId === g.id).reduce((s, p) => s + (porPiquete.get(p.id) ?? 0), 0)
              return (
                <li key={g.id} className="rounded-lg border border-borda p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{g.nome}</span>
                    <Selo tom={fora ? 'grave' : 'ok'}>{fora ? 'Fora do ar' : 'Online'}</Selo>
                  </div>
                  <div className="mt-1 text-xs text-suave">
                    {g.conexao === 'satelite' ? 'Satélite' : g.conexao === 'fibra' ? 'Fibra' : '4G'} · último contato {formatarHaQuanto(g.ultimaComunicacao, agora)}
                  </div>
                  <div className="text-xs text-suave">
                    Cobre: {nomesPiquetes.join(', ')} · {formatarNumero(animais)} animais
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
