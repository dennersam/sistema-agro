/** Marca provisória: folha/pasto estilizado + nome. */
export function Logo({ compacto = false }: { compacto?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill="var(--cor-primaria)" />
        <path
          d="M8 22c3-8 9-12 16-12-1 7-5 13-13 13"
          fill="none"
          stroke="var(--cor-primaria-texto)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M8 24c2-3 4-5 7-7" stroke="var(--cor-primaria-texto)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      {!compacto && <span className="text-base font-bold tracking-tight text-texto">Sistema Agro</span>}
    </div>
  )
}
