/** Ícone simples de cabeça de bovino (traço), no mesmo estilo dos ícones lucide. */
export function IconeBovino({ size = 18, className }: { size?: number; className?: string; 'aria-hidden'?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 5c0 2 1.5 3 3.5 3" />
      <path d="M20 5c0 2-1.5 3-3.5 3" />
      <path d="M7.5 8h9l1 4-1.5 5.5a3 3 0 0 1-2.9 2.5h-2.2a3 3 0 0 1-2.9-2.5L6.5 12z" />
      <path d="M10 16.5h.01M14 16.5h.01" />
      <path d="M3 10l3.5 1M21 10l-3.5 1" />
    </svg>
  )
}
