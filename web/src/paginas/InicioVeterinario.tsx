import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, SlidersHorizontal } from 'lucide-react'
import { getAgora, getAlertas, getItensDoDia } from '../api'
import { usePreferencias } from '../estado/PreferenciasContext'
import { useConsulta, useSessao } from '../estado/sessao'
import { formatarData, formatarHaQuanto, formatarHora } from '../domain/formatos'
import { ROTULO_TIPO_ITEM } from '../domain/rotulos'
import type { Gravidade, ItemDia, TipoItemDia } from '../domain/tipos'
import { Cabecalho } from '../ui/Cabecalho'
import { ConfigurarLista } from '../ui/ConfigurarLista'
import { EstadoVazio } from '../ui/EstadoVazio'
import { ICONE_TIPO, SeloGravidade, TOM_TIPO } from '../ui/Selo'
import { AcoesAlerta } from '../ui/AcoesAlerta'

const BARRA: Record<Gravidade, string> = { alta: 'bg-grave', media: 'bg-cio', baixa: 'bg-atencao' }
const ICONE_FUNDO: Record<string, string> = {
  grave: 'bg-grave-suave text-grave',
  cio: 'bg-cio-suave text-cio',
  atencao: 'bg-atencao-suave text-atencao',
  ok: 'bg-ok-suave text-ok',
  info: 'bg-info-suave text-info',
  neutro: 'bg-superficie-2 text-suave',
}

function quando(item: ItemDia, agora: Date): string {
  if (item.origem === 'tarefa') {
    return item.desde.getTime() < agora.getTime() ? `vencida ${formatarHaQuanto(item.desde, agora)}` : `vence hoje às ${formatarHora(item.desde)}`
  }
  return formatarHaQuanto(item.desde, agora)
}

export function InicioVeterinario() {
  const { preferencias, atualizar } = usePreferencias()
  const { despachar } = useSessao()
  const [configAberta, setConfigAberta] = useState(false)
  const config = preferencias.listaVet
  const agora = getAgora()

  const { dados: itens } = useConsulta(() => getItensDoDia(config), [config])
  const { dados: alertas } = useConsulta(() => getAlertas(), [])
  const alertaPorId = useMemo(() => new Map((alertas ?? []).map((a) => [a.id, a])), [alertas])

  const contagem = useMemo(() => {
    const c = new Map<TipoItemDia, number>()
    for (const i of itens ?? []) c.set(i.tipo, (c.get(i.tipo) ?? 0) + 1)
    return [...c]
  }, [itens])

  const botaoConfigurar = (
    <button className="botao" onClick={() => setConfigAberta(true)}>
      <SlidersHorizontal size={16} /> Configurar minha lista
    </button>
  )

  return (
    <div>
      <Cabecalho
        titulo={`Para ver hoje${itens ? ` — ${itens.length}` : ''}`}
        subtitulo={`${formatarData(agora)} · os casos mais graves primeiro`}
        acoes={botaoConfigurar}
      />

      {contagem.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {contagem.map(([tipo, n]) => {
            const Icone = ICONE_TIPO[tipo]
            return (
              <span key={tipo} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${ICONE_FUNDO[TOM_TIPO[tipo]]}`}>
                <Icone size={14} aria-hidden /> {n} {ROTULO_TIPO_ITEM[tipo].toLowerCase()}
              </span>
            )
          })}
        </div>
      )}

      {itens && itens.length === 0 && (
        <div className="cartao">
          {config.tiposAtivos.length === 0 ? (
            <EstadoVazio
              titulo="Nada para mostrar com a configuração atual"
              texto="Todos os tipos de item estão desligados. Ative os que fazem sentido para a sua rotina."
              acao={botaoConfigurar}
            />
          ) : (
            <EstadoVazio titulo="Tudo em dia" texto="Nenhum animal precisa de atenção com os filtros escolhidos." />
          )}
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {itens?.map((item) => {
          const Icone = ICONE_TIPO[item.tipo]
          const alerta = item.origem === 'alerta' ? alertaPorId.get(item.id) : undefined
          return (
            <li key={item.id} data-testid="item-dia" className="cartao relative flex gap-4 overflow-hidden p-4 pl-5">
              <span className={`absolute inset-y-0 left-0 w-1.5 ${BARRA[item.gravidade]}`} aria-hidden />
              <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${ICONE_FUNDO[TOM_TIPO[item.tipo]]}`}>
                <Icone size={20} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {item.animalId ? (
                    <Link to={`/animais/${item.animalId}`} className="font-semibold hover:underline">
                      {item.titulo}
                    </Link>
                  ) : (
                    <Link to="/dispositivos" className="font-semibold hover:underline">
                      {item.titulo}
                    </Link>
                  )}
                  <span className="text-sm text-suave">{ROTULO_TIPO_ITEM[item.tipo]}</span>
                  <SeloGravidade gravidade={item.gravidade} />
                  <span className="text-xs text-suave">{quando(item, agora)}</span>
                  {item.loteNome && <span className="text-xs text-suave">· {item.loteNome}</span>}
                </div>
                <p className="mt-1 text-sm">{item.motivo}</p>
                <p className="mt-1 text-sm font-medium text-primaria">→ {item.recomendacao}</p>
                <div className="mt-3">
                  {alerta ? (
                    <AcoesAlerta alerta={alerta} compacto />
                  ) : (
                    item.origem === 'tarefa' && (
                      <button className="botao text-xs !px-2 !py-1" onClick={() => despachar({ tipo: 'concluir_tarefa', tarefaId: item.id })}>
                        <CheckCircle2 size={14} /> Concluir
                      </button>
                    )
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <ConfigurarLista
        aberto={configAberta}
        aoFechar={() => setConfigAberta(false)}
        config={config}
        aoMudar={(c) => atualizar({ listaVet: c })}
      />
    </div>
  )
}
