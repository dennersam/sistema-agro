import {
  Baby,
  Bell,
  HeartPulse,
  MoveRight,
  Pill,
  Scale,
  Sparkles,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from 'lucide-react'
import type { EventoVida, TipoEvento } from '../domain/tipos'
import { formatarData, formatarHora } from '../domain/formatos'
import { ROTULO_TIPO_EVENTO } from '../domain/rotulos'

const ICONE: Record<TipoEvento, LucideIcon> = {
  nascimento: Sparkles,
  pesagem: Scale,
  vacina: Syringe,
  tratamento: Pill,
  cio: HeartPulse,
  inseminacao: HeartPulse,
  diagnostico_prenhez: Stethoscope,
  parto: Baby,
  mudanca_lote: MoveRight,
  alerta: Bell,
}

const COR: Partial<Record<TipoEvento, string>> = {
  tratamento: 'bg-grave-suave text-grave',
  alerta: 'bg-grave-suave text-grave',
  cio: 'bg-cio-suave text-cio',
  inseminacao: 'bg-cio-suave text-cio',
  parto: 'bg-info-suave text-info',
  diagnostico_prenhez: 'bg-info-suave text-info',
  vacina: 'bg-ok-suave text-ok',
}

export function LinhaDoTempo({ eventos, agora }: { eventos: EventoVida[]; agora: Date }) {
  if (!eventos.length) return <p className="text-sm text-suave">Nenhum evento registrado.</p>
  return (
    <ol className="relative flex flex-col gap-4 border-l border-borda pl-6">
      {eventos.map((e) => {
        const Icone = ICONE[e.tipo]
        const hoje = e.data.toDateString() === agora.toDateString()
        return (
          <li key={e.id} className="relative">
            <span className={`absolute top-0 -left-[37px] flex h-7 w-7 items-center justify-center rounded-full ${COR[e.tipo] ?? 'bg-superficie-2 text-suave'}`}>
              <Icone size={14} aria-hidden />
            </span>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-medium">{ROTULO_TIPO_EVENTO[e.tipo]}</span>
              <span className="text-xs text-suave">
                {formatarData(e.data)}
                {hoje && ` às ${formatarHora(e.data)}`}
              </span>
            </div>
            <p className="text-sm text-suave">{e.descricao}</p>
          </li>
        )
      })}
    </ol>
  )
}
