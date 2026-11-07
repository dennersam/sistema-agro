import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PreferenciasProvider, usePreferencias } from './estado/PreferenciasContext'
import { Layout } from './ui/Layout'
import { Entrada } from './paginas/Entrada'
import { NaoEncontrado } from './paginas/NaoEncontrado'
import { EmConstrucao } from './paginas/EmConstrucao'
import { InicioDono } from './paginas/InicioDono'
import { InicioVeterinario } from './paginas/InicioVeterinario'

function Inicio() {
  const { preferencias } = usePreferencias()
  return preferencias.perfil === 'veterinario' ? <InicioVeterinario /> : <InicioDono />
}

export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<Entrada />} />
      <Route element={<Layout />}>
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/animais" element={<EmConstrucao titulo="Animais" />} />
        <Route path="/animais/:id" element={<EmConstrucao titulo="Ficha do animal" />} />
        <Route path="/alertas" element={<EmConstrucao titulo="Alertas" />} />
        <Route path="/reproducao" element={<EmConstrucao titulo="Reprodução" />} />
        <Route path="/sanidade" element={<EmConstrucao titulo="Sanidade" />} />
        <Route path="/mapa" element={<EmConstrucao titulo="Mapa da fazenda" />} />
        <Route path="/dispositivos" element={<EmConstrucao titulo="Dispositivos" />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Route>
      <Route path="/index.html" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <PreferenciasProvider>
      <BrowserRouter>
        <Rotas />
      </BrowserRouter>
    </PreferenciasProvider>
  )
}
