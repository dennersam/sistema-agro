import { NavLink } from 'react-router-dom'
import {
  Bell,
  Cpu,
  HeartPulse,
  House,
  Map as MapaIcone,
  Syringe,
  type LucideIcon,
} from 'lucide-react'
import { IconeBovino } from './IconeBovino'
import type { Perfil } from '../domain/tipos'

interface ItemMenu {
  para: string
  rotulo: string
  icone: LucideIcon | typeof IconeBovino
}

const INICIO: ItemMenu = { para: '/inicio', rotulo: 'Início', icone: House }
const ANIMAIS: ItemMenu = { para: '/animais', rotulo: 'Animais', icone: IconeBovino }
const ALERTAS: ItemMenu = { para: '/alertas', rotulo: 'Alertas', icone: Bell }
const REPRODUCAO: ItemMenu = { para: '/reproducao', rotulo: 'Reprodução', icone: HeartPulse }
const SANIDADE: ItemMenu = { para: '/sanidade', rotulo: 'Sanidade', icone: Syringe }
const MAPA: ItemMenu = { para: '/mapa', rotulo: 'Mapa da fazenda', icone: MapaIcone }
const DISPOSITIVOS: ItemMenu = { para: '/dispositivos', rotulo: 'Dispositivos', icone: Cpu }

/** Mesmo menu para os dois perfis; muda só a ordem. */
export function itensDoMenu(perfil: Perfil): ItemMenu[] {
  return perfil === 'veterinario'
    ? [INICIO, ALERTAS, REPRODUCAO, ANIMAIS, SANIDADE, MAPA, DISPOSITIVOS]
    : [INICIO, ANIMAIS, ALERTAS, REPRODUCAO, SANIDADE, MAPA, DISPOSITIVOS]
}

export function Menu({ perfil, aoNavegar }: { perfil: Perfil; aoNavegar?: () => void }) {
  return (
    <nav className="flex flex-col gap-1 p-3" aria-label="Menu principal">
      {itensDoMenu(perfil).map(({ para, rotulo, icone: Icone }) => (
        <NavLink
          key={para}
          to={para}
          onClick={aoNavegar}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primaria-suave text-primaria'
                : 'text-suave hover:bg-superficie-2 hover:text-texto'
            }`
          }
        >
          <Icone size={18} aria-hidden />
          {rotulo}
        </NavLink>
      ))}
    </nav>
  )
}
