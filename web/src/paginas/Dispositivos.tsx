import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BatteryLow, Radio, Wifi } from 'lucide-react'
import { getAgora, getGateways, getMapasAuxiliares, getSensores } from '../api'
import { useConsulta } from '../estado/sessao'
import { formatarHaQuanto, formatarNumero } from '../domain/formatos'
import { ROTULO_TIPO_SENSOR } from '../domain/rotulos'
import { Cabecalho } from '../ui/Cabecalho'
import { CartaoKpi } from '../ui/CartaoKpi'
import { EstadoVazio } from '../ui/EstadoVazio'
import { Selo } from '../ui/Selo'

const LIMITE_OFFLINE = 30 * 60_000
const POR_PAGINA = 50

export function Dispositivos() {
  const agora = getAgora()
  const [aba, setAba] = useState<'gateways' | 'sensores'>('gateways')
  const [soProblema, setSoProblema] = useState(false)
  const [pagina, setPagina] = useState(1)
  const { dados: gateways } = useConsulta(() => getGateways(), [])
  const { dados: sensores } = useConsulta(() => getSensores(), [])
  const { dados: aux } = useConsulta(() => getMapasAuxiliares(), [])

  const offline = (d: Date) => agora.getTime() - d.getTime() > LIMITE_OFFLINE
  const sensoresFiltrados = useMemo(
    () => (sensores ?? []).filter((s) => !soProblema || s.bateriaPct < 20 || offline(s.ultimaComunicacao)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sensores, soProblema],
  )
  if (!gateways || !sensores || !aux) return <p className="text-suave">Carregando…</p>

  const gatewaysFiltrados = gateways.filter((g) => !soProblema || offline(g.ultimaComunicacao))
  const online = sensores.filter((s) => !offline(s.ultimaComunicacao)).length
  const bateriaBaixa = sensores.filter((s) => s.bateriaPct < 20).length
  const totalPaginas = Math.max(1, Math.ceil(sensoresFiltrados.length / POR_PAGINA))
  const paginaAtual = Math.min(pagina, totalPaginas)

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho titulo="Dispositivos" subtitulo="Gateways e sensores dos animais: sinal, bateria e última comunicação" />

      <div className="grid gap-4 sm:grid-cols-3">
        <CartaoKpi titulo="Sensores online" valor={`${formatarNumero(online)} de ${formatarNumero(sensores.length)}`} icone={Wifi} />
        <CartaoKpi
          titulo="Gateways online"
          valor={`${gateways.filter((g) => !offline(g.ultimaComunicacao)).length} de ${gateways.length}`}
          icone={Radio}
        />
        <CartaoKpi titulo="Bateria baixa (< 20%)" valor={formatarNumero(bateriaBaixa)} detalhe="trocar ou recarregar" icone={BatteryLow} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-borda p-0.5 text-sm" role="group" aria-label="Tipo de dispositivo">
          {(['gateways', 'sensores'] as const).map((a) => (
            <button
              key={a}
              className={`rounded-md px-4 py-1.5 ${aba === a ? 'bg-primaria text-primaria-texto' : 'text-suave'}`}
              onClick={() => {
                setAba(a)
                setPagina(1)
              }}
            >
              {a === 'gateways' ? 'Gateways' : 'Sensores'}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--cor-primaria)]"
            checked={soProblema}
            onChange={(e) => {
              setSoProblema(e.target.checked)
              setPagina(1)
            }}
          />
          Só com problema
        </label>
      </div>

      <section className="cartao overflow-x-auto">
        {aba === 'gateways' ? (
          gatewaysFiltrados.length === 0 ? (
            <EstadoVazio titulo="Nenhum gateway com problema" />
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-superficie-2 text-left text-xs text-suave uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Gateway</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Conexão</th>
                  <th className="px-4 py-2.5 font-medium">Último contato</th>
                  <th className="px-4 py-2.5 font-medium">Sensores</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cor-borda)]">
                {gatewaysFiltrados.map((g) => {
                  const fora = offline(g.ultimaComunicacao)
                  return (
                    <tr key={g.id} data-testid="linha-gateway">
                      <td className="px-4 py-2.5 font-medium">
                        {g.nome}
                        <div className="text-xs font-normal text-suave">{aux.piquetes.get(g.piqueteId)?.nome}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <Selo tom={fora ? 'grave' : 'ok'}>{fora ? 'Fora do ar' : 'Online'}</Selo>
                      </td>
                      <td className="px-4 py-2.5">{g.conexao === 'satelite' ? 'Satélite' : g.conexao === 'fibra' ? 'Fibra' : '4G'}</td>
                      <td className={`px-4 py-2.5 ${fora ? 'font-semibold text-grave' : ''}`}>{formatarHaQuanto(g.ultimaComunicacao, agora)}</td>
                      <td className="px-4 py-2.5">{formatarNumero(sensores.filter((s) => s.gatewayId === g.id).length)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )
        ) : sensoresFiltrados.length === 0 ? (
          <EstadoVazio titulo="Nenhum sensor com problema" />
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-superficie-2 text-left text-xs text-suave uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Sensor</th>
                  <th className="px-4 py-2.5 font-medium">Animal</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Gateway</th>
                  <th className="px-4 py-2.5 font-medium">Bateria</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Sinal</th>
                  <th className="px-4 py-2.5 font-medium">Último dado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cor-borda)]">
                {sensoresFiltrados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA).map((s) => {
                  const a = aux.animais.get(s.animalId)
                  const fora = offline(s.ultimaComunicacao)
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-2.5">
                        <div className="font-medium">{ROTULO_TIPO_SENSOR[s.tipo]}</div>
                        <div className="text-xs text-suave">{s.id}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        {a && (
                          <Link to={`/animais/${a.id}`} className="hover:underline">
                            {a.brinco}
                          </Link>
                        )}
                      </td>
                      <td className="hidden px-4 py-2.5 md:table-cell">{gateways.find((g) => g.id === s.gatewayId)?.nome}</td>
                      <td className={`px-4 py-2.5 ${s.bateriaPct < 20 ? 'font-semibold text-grave' : ''}`}>{s.bateriaPct}%</td>
                      <td className="hidden px-4 py-2.5 sm:table-cell">{s.sinalDbm} dBm</td>
                      <td className="px-4 py-2.5">{fora ? <Selo tom="grave">{formatarHaQuanto(s.ultimaComunicacao, agora)}</Selo> : formatarHaQuanto(s.ultimaComunicacao, agora)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {totalPaginas > 1 && (
              <div className="flex items-center justify-between border-t border-borda px-4 py-3 text-sm">
                <span className="text-suave">
                  Página {paginaAtual} de {totalPaginas} · {formatarNumero(sensoresFiltrados.length)} sensores
                </span>
                <div className="flex gap-2">
                  <button className="botao" disabled={paginaAtual <= 1} onClick={() => setPagina(paginaAtual - 1)}>
                    Anterior
                  </button>
                  <button className="botao" disabled={paginaAtual >= totalPaginas} onClick={() => setPagina(paginaAtual + 1)}>
                    Próxima
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
