import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PreferenciasProvider, usePreferencias } from './estado/PreferenciasContext'
import { Layout } from './ui/Layout'
import { Entrada } from './paginas/Entrada'
import { NaoEncontrado } from './paginas/NaoEncontrado'
import { InicioDono } from './paginas/InicioDono'
import { InicioVeterinario } from './paginas/InicioVeterinario'
import { Animais } from './paginas/Animais'
import { Alertas } from './paginas/Alertas'
import { FichaAnimal } from './paginas/FichaAnimal'
import { Reproducao } from './paginas/Reproducao'
import { Sanidade } from './paginas/Sanidade'
import { Mapa } from './paginas/Mapa'
import { Dispositivos } from './paginas/Dispositivos'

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
        <Route path="/animais" element={<Animais />} />
        <Route path="/animais/:id" element={<FichaAnimal />} />
        <Route path="/alertas" element={<Alertas />} />
        <Route path="/reproducao" element={<Reproducao />} />
        <Route path="/sanidade" element={<Sanidade />} />
        <Route path="/mapa" element={<Mapa />} />
        <Route path="/dispositivos" element={<Dispositivos />} />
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
