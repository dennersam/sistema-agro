import type { ConfigListaVet, Gravidade, TipoItemDia } from '../domain/tipos'
import { ROTULO_TIPO_ITEM } from '../domain/rotulos'
import { Dialogo } from './Dialogo'
import { ICONE_TIPO } from './Selo'

const GRUPOS: { titulo: string; tipos: TipoItemDia[] }[] = [
  { titulo: 'Alertas dos sensores', tipos: ['febre', 'cio', 'parto_iminente', 'queda_ruminacao', 'claudicacao', 'gateway_offline'] },
  { titulo: 'Tarefas agendadas do dia', tipos: ['vacina', 'diagnostico_prenhez', 'checagem_pos_parto', 'fim_carencia'] },
]

export function ConfigurarLista({
  aberto,
  aoFechar,
  config,
  aoMudar,
}: {
  aberto: boolean
  aoFechar: () => void
  config: ConfigListaVet
  aoMudar: (c: ConfigListaVet) => void
}) {
  const alternar = (tipo: TipoItemDia) => {
    const ativos = config.tiposAtivos.includes(tipo)
      ? config.tiposAtivos.filter((t) => t !== tipo)
      : [...config.tiposAtivos, tipo]
    aoMudar({ ...config, tiposAtivos: ativos })
  }
  return (
    <Dialogo
      titulo="Configurar minha lista"
      aberto={aberto}
      aoFechar={aoFechar}
      rodape={
        <button className="botao botao-primario" onClick={aoFechar}>
          Fechar
        </button>
      }
    >
      <p className="mb-4 text-sm text-suave">
        Escolha o que aparece na sua lista do dia. A escolha fica salva neste navegador.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        {GRUPOS.map((g) => (
          <fieldset key={g.titulo}>
            <legend className="mb-2 text-sm font-semibold">{g.titulo}</legend>
            <div className="flex flex-col gap-2">
              {g.tipos.map((t) => {
                const Icone = ICONE_TIPO[t]
                return (
                  <label key={t} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[var(--cor-primaria)]"
                      checked={config.tiposAtivos.includes(t)}
                      onChange={() => alternar(t)}
                      aria-label={ROTULO_TIPO_ITEM[t]}
                    />
                    <Icone size={14} className="text-suave" aria-hidden />
                    {ROTULO_TIPO_ITEM[t]}
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <label className="mt-5 flex items-center gap-2 text-sm">
        Mostrar a partir da gravidade
        <select
          className="campo"
          value={config.gravidadeMinima}
          onChange={(e) => aoMudar({ ...config, gravidadeMinima: e.target.value as Gravidade })}
        >
          <option value="baixa">Baixa (tudo)</option>
          <option value="media">Média</option>
          <option value="alta">Só alta</option>
        </select>
      </label>
    </Dialogo>
  )
}
