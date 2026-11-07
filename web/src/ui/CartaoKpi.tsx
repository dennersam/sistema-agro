import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function CartaoKpi({ titulo, valor, detalhe, icone: Icone }: { titulo: string; valor: ReactNode; detalhe?: ReactNode; icone?: LucideIcon }) {
  return (
    <div className="cartao flex flex-col gap-1 p-4">
      <div className="flex items-center justify-between text-sm text-suave">
        <span>{titulo}</span>
        {Icone && <Icone size={18} className="text-primaria" aria-hidden />}
      </div>
      <div className="text-2xl font-bold tracking-tight">{valor}</div>
      {detalhe && <div className="text-xs text-suave">{detalhe}</div>}
    </div>
  )
}
