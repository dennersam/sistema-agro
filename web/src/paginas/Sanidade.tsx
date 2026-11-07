import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { getAgora, getEventosPorTipo, getMapasAuxiliares, getTarefas } from '../api'
import { useConsulta, useSessao } from '../estado/sessao'
import { formatarData, formatarDiaHora, formatarHora } from '../domain/formatos'
import { NOME_CURTO_CATEGORIA } from '../domain/rotulos'
import type { Tarefa } from '../domain/tipos'
import { Cabecalho } from '../ui/Cabecalho'
import { EstadoVazio } from '../ui/EstadoVazio'
import { SeloTipo } from '../ui/Selo'

const DIA = 86_400_000

export function Sanidade() {
  const agora = getAgora()
  const { despachar } = useSessao()
  const { dados: tarefas } = useConsulta(() => getTarefas({ ateDias: 30 }), [])
  const { dados: tratamentos } = useConsulta(() => getEventosPorTipo('tratamento', 15), [])
  const { dados: aux } = useConsulta(() => getMapasAuxiliares(), [])
  if (!tarefas || !aux || !tratamentos) return <p className="text-suave">Carregando…</p>

  const fimHoje = new Date(agora)
  fimHoje.setHours(23, 59, 59, 999)
  const hoje = tarefas.filter((t) => t.vencimento.getTime() <= fimHoje.getTime())
  const semana = tarefas.filter((t) => t.vencimento.getTime() > fimHoje.getTime() && t.vencimento.getTime() <= agora.getTime() + 7 * DIA)
  const mes = tarefas.filter((t) => t.vencimento.getTime() > agora.getTime() + 7 * DIA)

  const linha = (t: Tarefa, testId?: string) => {
    const a = aux.animais.get(t.animalId)
    const vencida = t.vencimento.getTime() < agora.getTime()
    return (
      <li key={t.id} data-testid={testId} className="flex flex-wrap items-center gap-3 py-2.5">
        <SeloTipo tipo={t.tipo} />
        <div className="min-w-0 flex-1">
          {a ? (
            <Link to={`/animais/${a.id}`} className="font-medium hover:underline">
              {NOME_CURTO_CATEGORIA[a.categoria]} {a.brinco}
            </Link>
          ) : (
            '—'
          )}
          <span className="ml-2 text-sm text-suave">{t.descricao}</span>
        </div>
        <span className={`text-xs ${vencida ? 'font-semibold text-grave' : 'text-suave'}`}>
          {testId ? (vencida ? `atrasada · ${formatarHora(t.vencimento)}` : `hoje ${formatarHora(t.vencimento)}`) : formatarData(t.vencimento)}
        </span>
        <button className="botao text-xs !px-2 !py-1" onClick={() => despachar({ tipo: 'concluir_tarefa', tarefaId: t.id })}>
          <CheckCircle2 size={14} /> Concluir
        </button>
      </li>
    )
  }

  const bloco = (titulo: string, lista: Tarefa[], testId?: string, limite = 20) => (
    <section className="cartao p-4">
      <h2 className="mb-2 flex items-center justify-between font-semibold">
        {titulo} <span className="text-sm font-normal text-suave">{lista.length}</span>
      </h2>
      {lista.length === 0 ? (
        <EstadoVazio titulo="Nada agendado" />
      ) : (
        <ul className="divide-y divide-[var(--cor-borda)]">{lista.slice(0, limite).map((t) => linha(t, testId))}</ul>
      )}
      {lista.length > limite && <p className="mt-2 text-xs text-suave">e mais {lista.length - limite}</p>}
    </section>
  )

  return (
    <div className="flex flex-col gap-5">
      <Cabecalho titulo="Sanidade" subtitulo="Calendário de vacinas, diagnósticos, checagens e carências de medicamentos" />
      {bloco('Hoje', hoje, 'tarefa-hoje', 50)}
      <div className="grid gap-5 lg:grid-cols-2">
        {bloco('Próximos 7 dias', semana)}
        {bloco('Próximos 30 dias', mes)}
      </div>
      <section className="cartao p-4">
        <h2 className="mb-2 font-semibold">Tratamentos recentes (15 dias)</h2>
        {tratamentos.length === 0 ? (
          <EstadoVazio titulo="Nenhum tratamento registrado" />
        ) : (
          <ul className="divide-y divide-[var(--cor-borda)] text-sm">
            {tratamentos.map((e) => {
              const a = aux.animais.get(e.animalId)
              return (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    {a && (
                      <Link to={`/animais/${a.id}`} className="font-medium hover:underline">
                        {NOME_CURTO_CATEGORIA[a.categoria]} {a.brinco}
                      </Link>
                    )}
                    <div className="text-suave">{e.descricao}</div>
                  </div>
                  <div className="text-right text-xs text-suave">
                    <div>{formatarDiaHora(e.data)}</div>
                    {e.detalhes?.carenciaDias && <div>carência: {e.detalhes.carenciaDias} dias</div>}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
