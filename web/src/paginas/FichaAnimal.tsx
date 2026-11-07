import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BatteryLow, BatteryMedium } from 'lucide-react'
import {
  getAgora,
  getAlertas,
  getAnimais,
  getAnimal,
  getEventos,
  getLeituras,
  getLotes,
  getPiquetes,
  getProducaoLeite,
  getSensores,
} from '../api'
import { useConsulta } from '../estado/sessao'
import {
  formatarData,
  formatarDaquiA,
  formatarDiaHora,
  formatarHaQuanto,
  formatarIdade,
  formatarNumero,
} from '../domain/formatos'
import {
  NOME_CURTO_CATEGORIA,
  ROTULO_CATEGORIA,
  ROTULO_ESTADO_REPRODUTIVO,
  ROTULO_ESTADO_SAUDE,
  ROTULO_STATUS_ALERTA,
  ROTULO_TIPO_SENSOR,
} from '../domain/rotulos'
import { AcoesAlerta } from '../ui/AcoesAlerta'
import { GraficoSensores } from '../ui/GraficoSensores'
import { LinhaDoTempo } from '../ui/LinhaDoTempo'
import { Selo, SeloGravidade, SeloTipo } from '../ui/Selo'
import { NaoEncontrado } from './NaoEncontrado'
import { TOM_REPRODUCAO, TOM_SAUDE } from './Animais'

const EVENTOS_INICIAIS = 12

function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-suave">{rotulo}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  )
}

export function FichaAnimal() {
  const { id = '' } = useParams()
  const agora = getAgora()
  const [todosEventos, setTodosEventos] = useState(false)

  const { dados: animal, carregando } = useConsulta(() => getAnimal(id), [id])
  const { dados: leituras } = useConsulta(() => getLeituras(id, 10), [id])
  const { dados: eventos } = useConsulta(() => getEventos(id), [id])
  const { dados: alertas } = useConsulta(() => getAlertas({ animalId: id }), [id])
  const { dados: sensores } = useConsulta(() => getSensores({ animalId: id }), [id])
  const { dados: leite } = useConsulta(() => getProducaoLeite(id, 14), [id])
  const { dados: lotes } = useConsulta(() => getLotes(), [])
  const { dados: piquetes } = useConsulta(() => getPiquetes(), [])
  const { dados: mae } = useConsulta(
    async () => (animal?.maeBrinco ? (await getAnimais({ busca: animal.maeBrinco, pagina: 1, tamanho: 5 })).itens.find((a) => a.brinco === animal.maeBrinco) ?? null : null),
    [animal?.maeBrinco],
  )

  const ativos = useMemo(() => (alertas ?? []).filter((a) => a.status === 'aberto' || a.status === 'em_tratamento'), [alertas])

  if (carregando && !animal) return <p className="text-suave">Carregando…</p>
  if (!animal) return <NaoEncontrado mensagem="Animal não encontrado" voltarPara="/animais" rotuloVoltar="Voltar para a lista de animais" />

  const lote = lotes?.find((l) => l.id === animal.loteId)
  const piquete = piquetes?.find((p) => p.id === animal.piqueteId)
  const visiveis = todosEventos ? eventos : eventos?.slice(0, EVENTOS_INICIAIS)

  return (
    <div className="flex flex-col gap-5">
      <Link to="/animais" className="inline-flex items-center gap-1 text-sm text-suave hover:text-texto">
        <ArrowLeft size={16} /> Animais
      </Link>

      <section className="cartao p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {NOME_CURTO_CATEGORIA[animal.categoria]} {animal.brinco}
              {animal.nome && <span className="font-normal text-suave"> · {animal.nome}</span>}
            </h1>
            <p className="mt-1 text-sm text-suave">
              {ROTULO_CATEGORIA[animal.categoria]} · {animal.raca} · {animal.aptidao === 'leite' ? 'Leite' : 'Corte'} ·{' '}
              {formatarIdade(animal.nascimento, agora)} · {lote?.nome} ({piquete?.nome})
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Selo tom={TOM_SAUDE[animal.estadoSaude]}>{ROTULO_ESTADO_SAUDE[animal.estadoSaude]}</Selo>
            {animal.estadoReprodutivo !== 'nao_aplicavel' && (
              <Selo tom={TOM_REPRODUCAO[animal.estadoReprodutivo]}>{ROTULO_ESTADO_REPRODUTIVO[animal.estadoReprodutivo]}</Selo>
            )}
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Dado rotulo="Peso">{formatarNumero(animal.pesoKg)} kg</Dado>
          <Dado rotulo="Nascimento">{formatarData(animal.nascimento)}</Dado>
          <Dado rotulo="Mãe">
            {mae ? (
              <Link className="text-primaria hover:underline" to={`/animais/${mae.id}`}>
                {mae.brinco}
              </Link>
            ) : (
              (animal.maeBrinco ?? '—')
            )}
          </Dado>
          <Dado rotulo="Pai (touro/sêmen)">{animal.paiCodigo ?? '—'}</Dado>
          {animal.producaoLeiteLDia !== undefined && <Dado rotulo="Leite">{formatarNumero(animal.producaoLeiteLDia, 1)} L/dia</Dado>}
          {animal.partoPrevisto && (
            <Dado rotulo="Parto previsto">
              {formatarData(animal.partoPrevisto)} ({formatarDaquiA(animal.partoPrevisto, agora)})
            </Dado>
          )}
          {animal.dataInseminacao && !animal.partoPrevisto && <Dado rotulo="Inseminada em">{formatarData(animal.dataInseminacao)}</Dado>}
        </dl>
      </section>

      {ativos.length > 0 && (
        <section className="flex flex-col gap-3" aria-label="Alertas ativos">
          {ativos.map((al) => (
            <div key={al.id} className={`cartao border-l-4 p-4 ${al.gravidade === 'alta' ? 'border-l-[var(--cor-grave)]' : 'border-l-[var(--cor-cio)]'}`}>
              <div className="flex flex-wrap items-center gap-2">
                <SeloTipo tipo={al.tipo} />
                <SeloGravidade gravidade={al.gravidade} />
                <Selo>{ROTULO_STATUS_ALERTA[al.status]}</Selo>
                <span className="text-xs text-suave">desde {formatarDiaHora(al.inicio)} ({formatarHaQuanto(al.inicio, agora)})</span>
              </div>
              <p className="mt-2 text-sm">{al.resumo}</p>
              <p className="mt-1 text-sm font-medium text-primaria">→ {al.recomendacao}</p>
              <div className="mt-3">
                <AcoesAlerta alerta={al} />
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="cartao p-4 lg:col-span-2">
          <GraficoSensores leituras={leituras ?? []} producaoLeite={animal.categoria === 'vaca_lactacao' ? leite : undefined} />
        </section>

        <div className="flex flex-col gap-5">
          <section className="cartao p-4">
            <h2 className="mb-3 font-semibold">Sensores vinculados</h2>
            {sensores && sensores.length > 0 ? (
              <ul className="flex flex-col gap-3 text-sm">
                {sensores.map((s) => {
                  const offline = agora.getTime() - s.ultimaComunicacao.getTime() > 30 * 60_000
                  return (
                    <li key={s.id} className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-medium">{ROTULO_TIPO_SENSOR[s.tipo]}</div>
                        <div className="text-xs text-suave">
                          {s.id} · último dado {formatarHaQuanto(s.ultimaComunicacao, agora)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {offline && <Selo tom="grave">Sem sinal</Selo>}
                        <span className={`inline-flex items-center gap-1 text-xs ${s.bateriaPct < 20 ? 'text-grave' : 'text-suave'}`}>
                          {s.bateriaPct < 20 ? <BatteryLow size={14} /> : <BatteryMedium size={14} />}
                          {s.bateriaPct}%
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-suave">Nenhum sensor vinculado ainda.</p>
            )}
          </section>

          <section className="cartao p-4">
            <h2 className="mb-4 font-semibold">Linha do tempo</h2>
            <LinhaDoTempo eventos={visiveis ?? []} agora={agora} />
            {eventos && eventos.length > EVENTOS_INICIAIS && (
              <button className="botao mt-4 w-full justify-center" onClick={() => setTodosEventos((v) => !v)}>
                {todosEventos ? 'Mostrar menos' : `Ver todos os ${eventos.length} eventos`}
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
