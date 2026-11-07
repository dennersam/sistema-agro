import { useNavigate } from 'react-router-dom'
import { BarChart3, Stethoscope } from 'lucide-react'
import { usePreferencias } from '../estado/PreferenciasContext'
import type { Perfil } from '../domain/tipos'
import { Logo } from '../ui/Logo'

const OPCOES: { perfil: Perfil; titulo: string; texto: string; icone: typeof BarChart3 }[] = [
  {
    perfil: 'dono',
    titulo: 'Dono / gestor',
    texto: 'Indicadores da fazenda, evolução do rebanho e da produção, resumo dos alertas.',
    icone: BarChart3,
  },
  {
    perfil: 'veterinario',
    titulo: 'Veterinário',
    texto: 'Lista do dia com os animais que precisam de atenção e o que fazer em cada caso.',
    icone: Stethoscope,
  },
]

export function Entrada() {
  const { atualizar } = usePreferencias()
  const navegar = useNavigate()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo />
        <h1 className="text-2xl font-bold">Monitoramento do rebanho, do nascimento ao abate</h1>
        <p className="text-suave">Fazenda Boa Vista · ambiente de demonstração com dados simulados</p>
      </div>
      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        {OPCOES.map(({ perfil, titulo, texto, icone: Icone }) => (
          <button
            key={perfil}
            className="cartao flex flex-col items-start gap-3 p-6 text-left transition hover:border-primaria"
            onClick={() => {
              atualizar({ perfil })
              navegar('/inicio')
            }}
          >
            <span className="rounded-lg bg-primaria-suave p-2 text-primaria">
              <Icone size={24} />
            </span>
            <span className="text-lg font-semibold">Entrar como {titulo}</span>
            <span className="text-sm text-suave">{texto}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
