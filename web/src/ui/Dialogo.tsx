import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Dialogo({ titulo, aberto, aoFechar, children, rodape }: { titulo: string; aberto: boolean; aoFechar: () => void; children: ReactNode; rodape?: ReactNode }) {
  useEffect(() => {
    if (!aberto) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && aoFechar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [aberto, aoFechar])
  if (!aberto) return null
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="absolute inset-0 bg-black/40" onClick={aoFechar} />
      <div className="cartao relative z-10 m-0 w-full max-w-lg rounded-b-none p-5 sm:m-4 sm:rounded-b-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button className="botao" onClick={aoFechar} aria-label="Fechar diálogo">
            <X size={16} />
          </button>
        </div>
        {children}
        {rodape && <div className="mt-5 flex justify-end gap-2">{rodape}</div>}
      </div>
    </div>
  )
}
