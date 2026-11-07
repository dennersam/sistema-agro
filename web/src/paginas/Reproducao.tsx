import { Link } from 'react-router-dom'
import { Baby, CalendarClock, HeartPulse, Stethoscope } from 'lucide-react'
import { getAgora, getMapasAuxiliares, getReproducao } from '../api'
import { useConsulta, useSessao } from '../estado/sessao'
import { formatarData, formatarDaquiA, formatarDiaHora, formatarHaQuanto } from '../domain/formatos'
import { NOME_CURTO_CATEGORIA } from '../domain/rotulos'
import type { Animal } from '../domain/tipos'
import { AcoesAlerta } from '../ui/AcoesAlerta'
import { Cabecalho } from '../ui/Cabecalho'
import { CartaoKpi } from '../ui/CartaoKpi'
import { EstadoVazio } from '../ui/EstadoVazio'

function NomeAnimal({ animal }: { animal?: Animal }) {
  if (!animal) return <span>—</span>
  return (
    <Link to={`/animais/${animal.id}`} className="font-medium hover:underline">
      {NOME_CURTO_CATEGORIA[animal.categoria]} {animal.brinco}
      {animal.nome && <span className="font-normal text-suave"> · {animal.nome}</span>}
    </Link>
  )
}

export function Reproducao() {
  const agora = getAgora()
  const { despachar } = useSessao()
  const { dados: r } = useConsulta(() => getReproducao(), [])
  const { dados: aux } = useConsulta(() => getMapasAuxiliares(), [])
  if (!r || !aux) return <p className="text-suave">Carregando…</p>
  const animal = (id?: string) => (id ? aux.animais.get(id) : undefined)

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho titulo="Reprodução" subtitulo="Cios detectados, inseminações, diagnósticos e partos previstos" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CartaoKpi titulo="Cios agora" valor={r.cios.length} detalhe="detectados pelos sensores" icone={HeartPulse} />
        <CartaoKpi titulo="Inseminações (30 dias)" valor={r.inseminacoes.length} icone={CalendarClock} />
        <CartaoKpi titulo="Diagnósticos pendentes" valor={r.diagnosticosPendentes.length} detalhe="próximos 7 dias" icone={Stethoscope} />
        <CartaoKpi titulo="Partos previstos (30 dias)" valor={r.partosPrevistos.length} icone={Baby} />
      </div>

      <section className="cartao p-4">
        <h2 className="mb-3 font-semibold">Cios ativos</h2>
        {r.cios.length === 0 ? (
          <EstadoVazio titulo="Nenhum cio ativo agora" />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {r.cios.map((c) => (
              <li key={c.id} className="rounded-lg border border-borda p-3">
                <div className="flex items-center justify-between gap-2">
                  <NomeAnimal animal={animal(c.animalId)} />
                  <span className="text-xs text-suave">início {formatarHaQuanto(c.inicio, agora)}</span>
                </div>
                <p className="mt-1 text-sm text-suave">{c.resumo}</p>
                <p className="mt-1 text-sm font-semibold text-cio">{c.recomendacao}</p>
                <div className="mt-3">
                  <AcoesAlerta alerta={c} compacto />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="cartao p-4">
          <h2 className="mb-3 font-semibold">Partos previstos (30 dias)</h2>
          <ul className="divide-y divide-[var(--cor-borda)] text-sm">
            {r.partosPrevistos.slice(0, 15).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                <NomeAnimal animal={a} />
                <span className={a.partoPrevisto!.getTime() - agora.getTime() < 86_400_000 ? 'font-semibold text-cio' : 'text-suave'}>
                  {formatarData(a.partoPrevisto!)} ({formatarDaquiA(a.partoPrevisto!, agora)})
                </span>
              </li>
            ))}
          </ul>
          {r.partosPrevistos.length > 15 && <p className="mt-2 text-xs text-suave">e mais {r.partosPrevistos.length - 15} partos</p>}
        </section>

        <section className="cartao p-4">
          <h2 className="mb-3 font-semibold">Diagnósticos de prenhez pendentes</h2>
          {r.diagnosticosPendentes.length === 0 ? (
            <EstadoVazio titulo="Nenhum diagnóstico pendente" />
          ) : (
            <ul className="divide-y divide-[var(--cor-borda)] text-sm">
              {r.diagnosticosPendentes.slice(0, 10).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2 py-2">
                  <div>
                    <NomeAnimal animal={animal(t.animalId)} />
                    <div className="text-xs text-suave">vence {formatarDiaHora(t.vencimento)}</div>
                  </div>
                  <button className="botao text-xs !px-2 !py-1" onClick={() => despachar({ tipo: 'concluir_tarefa', tarefaId: t.id })}>
                    Concluir
                  </button>
                </li>
              ))}
            </ul>
          )}
          {r.diagnosticosPendentes.length > 10 && (
            <p className="mt-2 text-xs text-suave">e mais {r.diagnosticosPendentes.length - 10} diagnósticos nos próximos dias</p>
          )}
        </section>
      </div>

      <section className="cartao p-4">
        <h2 className="mb-3 font-semibold">Inseminações recentes (30 dias)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-suave uppercase">
              <tr>
                <th className="py-2 pr-4 font-medium">Data</th>
                <th className="py-2 pr-4 font-medium">Animal</th>
                <th className="py-2 pr-4 font-medium">Sêmen</th>
                <th className="py-2 font-medium">Método</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cor-borda)]">
              {r.inseminacoes.slice(0, 20).map((e) => (
                <tr key={e.id}>
                  <td className="py-2 pr-4">{formatarData(e.data)}</td>
                  <td className="py-2 pr-4">
                    <NomeAnimal animal={animal(e.animalId)} />
                  </td>
                  <td className="py-2 pr-4">{e.detalhes?.semen ?? '—'}</td>
                  <td className="py-2">{e.detalhes?.metodo ?? 'IA'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
