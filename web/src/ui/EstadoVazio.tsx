import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'

export function EstadoVazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Inbox size={32} className="text-suave" aria-hidden />
      <p className="font-medium">{titulo}</p>
      {texto && <p className="max-w-md text-sm text-suave">{texto}</p>}
      {acao && <div className="mt-2">{acao}</div>}
    </div>
  )
}
