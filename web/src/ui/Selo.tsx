import type { ReactNode } from 'react'
import {
  Activity,
  Baby,
  Footprints,
  HeartPulse,
  Pill,
  Radio,
  Stethoscope,
  Syringe,
  Thermometer,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import type { Gravidade, TipoItemDia } from '../domain/tipos'
import { ROTULO_GRAVIDADE, ROTULO_TIPO_ITEM } from '../domain/rotulos'

export type Tom = 'grave' | 'cio' | 'atencao' | 'ok' | 'info' | 'neutro'

const CLASSES: Record<Tom, string> = {
  grave: 'bg-grave-suave text-grave',
  cio: 'bg-cio-suave text-cio',
  atencao: 'bg-atencao-suave text-atencao',
  ok: 'bg-ok-suave text-ok',
  info: 'bg-info-suave text-info',
  neutro: 'bg-superficie-2 text-suave',
}

export function Selo({ tom = 'neutro', children, icone: Icone }: { tom?: Tom; children: ReactNode; icone?: LucideIcon }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${CLASSES[tom]}`}>
      {Icone && <Icone size={12} aria-hidden />}
      {children}
    </span>
  )
}

export const TOM_GRAVIDADE: Record<Gravidade, Tom> = { alta: 'grave', media: 'cio', baixa: 'atencao' }

export function SeloGravidade({ gravidade }: { gravidade: Gravidade }) {
  return <Selo tom={TOM_GRAVIDADE[gravidade]}>{ROTULO_GRAVIDADE[gravidade]}</Selo>
}

export const ICONE_TIPO: Record<TipoItemDia, LucideIcon> = {
  febre: Thermometer,
  cio: HeartPulse,
  parto_iminente: Baby,
  queda_ruminacao: Wheat,
  claudicacao: Footprints,
  gateway_offline: Radio,
  vacina: Syringe,
  diagnostico_prenhez: Stethoscope,
  checagem_pos_parto: Activity,
  fim_carencia: Pill,
}

export const TOM_TIPO: Record<TipoItemDia, Tom> = {
  febre: 'grave',
  cio: 'cio',
  parto_iminente: 'info',
  queda_ruminacao: 'atencao',
  claudicacao: 'atencao',
  gateway_offline: 'grave',
  vacina: 'ok',
  diagnostico_prenhez: 'info',
  checagem_pos_parto: 'info',
  fim_carencia: 'atencao',
}

export function SeloTipo({ tipo }: { tipo: TipoItemDia }) {
  return (
    <Selo tom={TOM_TIPO[tipo]} icone={ICONE_TIPO[tipo]}>
      {ROTULO_TIPO_ITEM[tipo]}
    </Selo>
  )
}
