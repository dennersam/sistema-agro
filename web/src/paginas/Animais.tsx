import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { getAgora, getAlertas, getAnimais, getLotes, getPiquetes, type FiltroAnimais } from '../api'
import { useConsulta } from '../estado/sessao'
import { formatarIdade, formatarNumero } from '../domain/formatos'
import {
  ROTULO_CATEGORIA,
  ROTULO_ESTADO_REPRODUTIVO,
  ROTULO_ESTADO_SAUDE,
} from '../domain/rotulos'
import type { Aptidao, Categoria, EstadoReprodutivo, EstadoSaude } from '../domain/tipos'
import { Cabecalho } from '../ui/Cabecalho'
import { EstadoVazio } from '../ui/EstadoVazio'
import { Selo, SeloTipo, type Tom } from '../ui/Selo'

const TAMANHO = 50

export const TOM_SAUDE: Record<EstadoSaude, Tom> = { saudavel: 'ok', observacao: 'atencao', em_tratamento: 'grave' }
export const TOM_REPRODUCAO: Record<EstadoReprodutivo, Tom> = {
  nao_aplicavel: 'neutro',
  vazia: 'neutro',
  inseminada: 'info',
  prenhe: 'ok',
  recem_parida: 'cio',
}

export function Animais() {
  const [params, setParams] = useSearchParams()
  const navegar = useNavigate()
  const agora = getAgora()
  const [busca, setBusca] = useState(params.get('busca') ?? '')

  const filtro: FiltroAnimais = {
    busca: params.get('busca') ?? undefined,
    aptidao: (params.get('aptidao') as Aptidao) || undefined,
    loteId: params.get('lote') ?? undefined,
    piqueteId: params.get('piquete') ?? undefined,
    categoria: (params.get('categoria') as Categoria) || undefined,
    estadoSaude: (params.get('saude') as EstadoSaude) || undefined,
    estadoReprodutivo: (params.get('reproducao') as EstadoReprodutivo) || undefined,
    pagina: Number(params.get('pagina') ?? 1) || 1,
    tamanho: TAMANHO,
  }
  const chave = params.toString()

  const { dados: pagina } = useConsulta(() => getAnimais(filtro), [chave])
  const { dados: lotes } = useConsulta(() => getLotes(), [])
  const { dados: piquetes } = useConsulta(() => getPiquetes(), [])
  const { dados: alertas } = useConsulta(() => getAlertas({ status: 'aberto' }), [])

  const nomeLote = useMemo(() => new Map((lotes ?? []).map((l) => [l.id, l.nome])), [lotes])
  const alertasPorAnimal = useMemo(() => {
    const m = new Map<string, typeof alertas>()
    for (const a of alertas ?? []) if (a.animalId) m.set(a.animalId, [...(m.get(a.animalId) ?? []), a])
    return m
  }, [alertas])

  // busca com pequeno atraso para não recarregar a cada tecla
  useEffect(() => {
    const atual = params.get('busca') ?? ''
    if (busca === atual) return
    const t = setTimeout(() => mudar('busca', busca), 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busca])

  function mudar(chaveParam: string, valor: string) {
    const novo = new URLSearchParams(params)
    if (valor) novo.set(chaveParam, valor)
    else novo.delete(chaveParam)
    if (chaveParam !== 'pagina') novo.delete('pagina')
    setParams(novo, { replace: true })
  }

  const limpar = () => {
    setBusca('')
    setParams(new URLSearchParams(), { replace: true })
  }
  const temFiltro = [...params.keys()].some((k) => k !== 'pagina')
  const totalPaginas = pagina ? Math.max(1, Math.ceil(pagina.total / TAMANHO)) : 1
  const piqueteFiltrado = piquetes?.find((p) => p.id === filtro.piqueteId)

  const seletor = (rotulo: string, chaveParam: string, opcoes: [string, string][]) => (
    <label className="flex flex-col gap-1 text-xs text-suave">
      {rotulo}
      <select className="campo text-texto" value={params.get(chaveParam) ?? ''} onChange={(e) => mudar(chaveParam, e.target.value)}>
        <option value="">Todos</option>
        {opcoes.map(([v, r]) => (
          <option key={v} value={v}>
            {r}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <div>
      <Cabecalho
        titulo="Animais"
        subtitulo={
          pagina
            ? `${formatarNumero(pagina.total)} animais encontrados${piqueteFiltrado ? ` no piquete ${piqueteFiltrado.nome}` : ''}`
            : 'Carregando…'
        }
      />

      <div className="cartao mb-4 flex flex-wrap items-end gap-3 p-4">
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs text-suave">
          Buscar por brinco ou nome
          <span className="relative">
            <Search size={16} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-suave" aria-hidden />
            <input className="campo w-full !pl-8 text-texto" placeholder="Ex.: 4521" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </span>
        </label>
        {seletor('Aptidão', 'aptidao', [
          ['corte', 'Corte'],
          ['leite', 'Leite'],
        ])}
        {seletor('Lote', 'lote', (lotes ?? []).map((l) => [l.id, l.nome]))}
        {seletor('Categoria', 'categoria', Object.entries(ROTULO_CATEGORIA))}
        {seletor('Saúde', 'saude', Object.entries(ROTULO_ESTADO_SAUDE))}
        {seletor(
          'Reprodução',
          'reproducao',
          Object.entries(ROTULO_ESTADO_REPRODUTIVO).filter(([k]) => k !== 'nao_aplicavel'),
        )}
        {temFiltro && pagina && pagina.total > 0 && (
          <button className="botao" onClick={limpar}>
            Limpar filtros
          </button>
        )}
      </div>

      <div className="cartao overflow-hidden">
        {pagina && pagina.total === 0 ? (
          <EstadoVazio
            titulo="Nenhum animal encontrado com esses filtros"
            texto="Confira o número do brinco ou remova algum filtro."
            acao={
              <button className="botao" onClick={limpar}>
                Limpar filtros
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-superficie-2 text-left text-xs text-suave uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Brinco</th>
                  <th className="px-4 py-2.5 font-medium">Categoria</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Raça</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Idade</th>
                  <th className="hidden px-4 py-2.5 font-medium lg:table-cell">Lote</th>
                  <th className="px-4 py-2.5 font-medium">Saúde</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Reprodução</th>
                  <th className="px-4 py-2.5 font-medium">Alertas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cor-borda)]">
                {pagina?.itens.map((a) => (
                  <tr
                    key={a.id}
                    data-testid="linha-animal"
                    className="cursor-pointer hover:bg-superficie-2"
                    onClick={() => navegar(`/animais/${a.id}`)}
                  >
                    <td className="px-4 py-2.5">
                      <span className="font-semibold">{a.brinco}</span>
                      {a.nome && <span className="ml-1 text-suave">· {a.nome}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      {ROTULO_CATEGORIA[a.categoria]}
                      <span className="ml-1 text-xs text-suave">({a.aptidao})</span>
                    </td>
                    <td className="hidden px-4 py-2.5 md:table-cell">{a.raca}</td>
                    <td className="hidden px-4 py-2.5 sm:table-cell">{formatarIdade(a.nascimento, agora)}</td>
                    <td className="hidden px-4 py-2.5 lg:table-cell">{nomeLote.get(a.loteId)}</td>
                    <td className="px-4 py-2.5">
                      <Selo tom={TOM_SAUDE[a.estadoSaude]}>{ROTULO_ESTADO_SAUDE[a.estadoSaude]}</Selo>
                    </td>
                    <td className="hidden px-4 py-2.5 md:table-cell">
                      {a.estadoReprodutivo !== 'nao_aplicavel' && (
                        <Selo tom={TOM_REPRODUCAO[a.estadoReprodutivo]}>{ROTULO_ESTADO_REPRODUTIVO[a.estadoReprodutivo]}</Selo>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {(alertasPorAnimal.get(a.id) ?? []).map((al) => (
                          <SeloTipo key={al.id} tipo={al.tipo} />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pagina && pagina.total > TAMANHO && (
          <div className="flex items-center justify-between border-t border-borda px-4 py-3 text-sm">
            <span className="text-suave">
              Página {filtro.pagina} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <button className="botao" disabled={filtro.pagina <= 1} onClick={() => mudar('pagina', String(filtro.pagina - 1))} aria-label="Página anterior">
                <ChevronLeft size={16} />
              </button>
              <button className="botao" disabled={filtro.pagina >= totalPaginas} onClick={() => mudar('pagina', String(filtro.pagina + 1))} aria-label="Próxima página">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
