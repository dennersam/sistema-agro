import { useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Menu as MenuIcone, Moon, Sun, X } from 'lucide-react'
import { usePreferencias } from '../estado/PreferenciasContext'
import type { Perfil } from '../domain/tipos'
import { Menu } from './Menu'
import { Logo } from './Logo'

export const ROTULO_PERFIL: Record<Perfil, string> = {
  dono: 'Dono / gestor',
  veterinario: 'Veterinário',
}

function Topo({ aoAbrirMenu }: { aoAbrirMenu: () => void }) {
  const { preferencias, atualizar } = usePreferencias()
  const navegar = useNavigate()
  const escuro = preferencias.tema === 'escuro'

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-borda bg-superficie px-4">
      <button className="botao md:hidden" onClick={aoAbrirMenu} aria-label="Abrir menu">
        <MenuIcone size={18} />
      </button>
      <div className="md:hidden">
        <Logo compacto />
      </div>
      <div className="hidden text-sm text-suave sm:block">
        <span className="font-semibold text-texto">Fazenda Boa Vista</span> · Simulação
      </div>
      <div className="ml-auto flex items-center gap-2">
        <label className="sr-only" htmlFor="perfil">
          Perfil
        </label>
        <select
          id="perfil"
          className="campo"
          value={preferencias.perfil ?? 'dono'}
          onChange={(e) => {
            atualizar({ perfil: e.target.value as Perfil })
            navegar('/inicio')
          }}
        >
          <option value="dono">{ROTULO_PERFIL.dono}</option>
          <option value="veterinario">{ROTULO_PERFIL.veterinario}</option>
        </select>
        <button
          className="botao"
          onClick={() => atualizar({ tema: escuro ? 'claro' : 'escuro' })}
          aria-label={escuro ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
          title={escuro ? 'Modo claro' : 'Modo escuro'}
        >
          {escuro ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  )
}

export function Layout() {
  const { preferencias } = usePreferencias()
  const [menuAberto, setMenuAberto] = useState(false)

  if (!preferencias.perfil) return <Navigate to="/" replace />
  const perfil = preferencias.perfil

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-borda bg-superficie md:flex">
        <div className="flex h-14 items-center border-b border-borda px-4">
          <Logo />
        </div>
        <Menu perfil={perfil} />
        <div className="mt-auto p-4 text-xs text-suave">Protótipo · dados simulados</div>
      </aside>

      {menuAberto && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuAberto(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-superficie shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-borda px-4">
              <Logo />
              <button className="botao" onClick={() => setMenuAberto(false)} aria-label="Fechar menu">
                <X size={18} />
              </button>
            </div>
            <Menu perfil={perfil} aoNavegar={() => setMenuAberto(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topo aoAbrirMenu={() => setMenuAberto(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
