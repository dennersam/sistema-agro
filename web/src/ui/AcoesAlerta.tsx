import { useState, type ReactNode } from 'react'
import { Check, CheckCheck, Pill, X } from 'lucide-react'
import type { Alerta, Sexo } from '../domain/tipos'
import { useSessao } from '../estado/sessao'
import { Dialogo } from './Dialogo'

type Formulario = null | 'tratamento' | 'descarte' | 'inseminacao' | 'parto'

const SEMEN_SUGERIDO = ['HOL-7703', 'GIR-1180', 'JER-0932', 'NEL-4471', 'ANG-2210']

function Rodape({ aoCancelar, aoConfirmar, rotulo }: { aoCancelar: () => void; aoConfirmar: () => void; rotulo: string }) {
  return (
    <>
      <button className="botao" onClick={aoCancelar}>
        Cancelar
      </button>
      <button className="botao botao-primario" onClick={aoConfirmar}>
        {rotulo}
      </button>
    </>
  )
}

/** Ações de um alerta, conforme o tipo. Usadas na lista do dia, na ficha do animal e na tela de alertas. */
export function AcoesAlerta({ alerta, compacto = false }: { alerta: Alerta; compacto?: boolean }) {
  const { despachar, estado } = useSessao()
  const [form, setForm] = useState<Formulario>(null)
  const [medicamento, setMedicamento] = useState('Flunixina meglumina')
  const [carencia, setCarencia] = useState(3)
  const [motivo, setMotivo] = useState('')
  const [semen, setSemen] = useState(SEMEN_SUGERIDO[0])
  const [sexo, setSexo] = useState<Sexo>('F')
  const fechar = () => setForm(null)
  const tam = compacto ? 'text-xs !px-2 !py-1' : ''

  if (alerta.status === 'resolvido' || alerta.status === 'descartado') return null

  let principais: ReactNode = null
  switch (alerta.tipo) {
    case 'febre':
    case 'queda_ruminacao':
    case 'claudicacao':
      principais =
        alerta.status === 'em_tratamento' ? (
          <button className={`botao ${tam}`} onClick={() => despachar({ tipo: 'resolver', alertaId: alerta.id })}>
            <CheckCheck size={14} /> Marcar como resolvido
          </button>
        ) : (
          <button className={`botao botao-primario ${tam}`} onClick={() => setForm('tratamento')}>
            <Pill size={14} /> Iniciar tratamento
          </button>
        )
      break
    case 'cio':
      principais = estado.cioConfirmado.includes(alerta.id) ? (
        <button className={`botao botao-primario ${tam}`} onClick={() => setForm('inseminacao')}>
          <Check size={14} /> Registrar inseminação
        </button>
      ) : (
        <>
          <button
            className={`botao botao-primario ${tam}`}
            onClick={() => despachar({ tipo: 'confirmar_cio', alertaId: alerta.id })}
          >
            <Check size={14} /> Confirmar cio
          </button>
          <button className={`botao ${tam}`} onClick={() => setForm('inseminacao')}>
            Registrar inseminação
          </button>
        </>
      )
      break
    case 'parto_iminente':
      principais = (
        <button className={`botao botao-primario ${tam}`} onClick={() => setForm('parto')}>
          <Check size={14} /> Registrar parto
        </button>
      )
      break
    case 'gateway_offline':
      principais = (
        <button
          className={`botao botao-primario ${tam}`}
          onClick={() => despachar({ tipo: 'verificar_gateway', alertaId: alerta.id })}
        >
          <Check size={14} /> Marcar como verificado
        </button>
      )
      break
  }

  return (
    <div className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
      {principais}
      {alerta.tipo !== 'gateway_offline' && alerta.status === 'aberto' && (
        <button className={`botao ${tam}`} onClick={() => setForm('descarte')}>
          <X size={14} /> Descartar
        </button>
      )}

      <Dialogo
        titulo="Iniciar tratamento"
        aberto={form === 'tratamento'}
        aoFechar={fechar}
        rodape={
          <Rodape
            aoCancelar={fechar}
            rotulo="Confirmar tratamento"
            aoConfirmar={() => {
              despachar({ tipo: 'iniciar_tratamento', alertaId: alerta.id, medicamento, carenciaDias: carencia })
              fechar()
            }}
          />
        }
      >
        <div className="flex flex-col gap-3 text-sm">
          <label className="flex flex-col gap-1">
            Medicamento
            <input className="campo" value={medicamento} onChange={(e) => setMedicamento(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            Carência (dias)
            <input
              className="campo"
              type="number"
              min={0}
              max={60}
              value={carencia}
              onChange={(e) => setCarencia(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <p className="text-suave">Será criada uma tarefa de fim de carência na data correspondente.</p>
        </div>
      </Dialogo>

      <Dialogo
        titulo="Descartar alerta"
        aberto={form === 'descarte'}
        aoFechar={fechar}
        rodape={
          <Rodape
            aoCancelar={fechar}
            rotulo="Confirmar descarte"
            aoConfirmar={() => {
              despachar({ tipo: 'descartar', alertaId: alerta.id, motivo: motivo || undefined })
              fechar()
            }}
          />
        }
      >
        <label className="flex flex-col gap-1 text-sm">
          Motivo (opcional)
          <input
            className="campo"
            placeholder="Ex.: animal estava ao sol, falso alarme"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </label>
        <p className="mt-3 text-sm text-suave">O descarte ajuda a medir a precisão dos alertas.</p>
      </Dialogo>

      <Dialogo
        titulo="Registrar inseminação"
        aberto={form === 'inseminacao'}
        aoFechar={fechar}
        rodape={
          <Rodape
            aoCancelar={fechar}
            rotulo="Registrar"
            aoConfirmar={() => {
              despachar({ tipo: 'registrar_inseminacao', alertaId: alerta.id, touroOuSemen: semen })
              fechar()
            }}
          />
        }
      >
        <label className="flex flex-col gap-1 text-sm">
          Touro / sêmen
          <input className="campo" list={`semen-${alerta.id}`} value={semen} onChange={(e) => setSemen(e.target.value)} />
          <datalist id={`semen-${alerta.id}`}>
            {SEMEN_SUGERIDO.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>
        {alerta.janelaInseminacao && <p className="mt-3 text-sm text-suave">{alerta.recomendacao}</p>}
      </Dialogo>

      <Dialogo
        titulo="Registrar parto"
        aberto={form === 'parto'}
        aoFechar={fechar}
        rodape={
          <Rodape
            aoCancelar={fechar}
            rotulo="Registrar parto"
            aoConfirmar={() => {
              despachar({ tipo: 'registrar_parto', alertaId: alerta.id, sexoBezerro: sexo })
              fechar()
            }}
          />
        }
      >
        <fieldset className="flex gap-4 text-sm">
          <legend className="mb-2">Sexo do bezerro</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name={`sexo-${alerta.id}`} checked={sexo === 'F'} onChange={() => setSexo('F')} /> Fêmea
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name={`sexo-${alerta.id}`} checked={sexo === 'M'} onChange={() => setSexo('M')} /> Macho
          </label>
        </fieldset>
        <p className="mt-3 text-sm text-suave">O bezerro entra no rebanho com a mãe já vinculada.</p>
      </Dialogo>
    </div>
  )
}
