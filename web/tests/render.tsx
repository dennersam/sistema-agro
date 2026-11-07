import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PreferenciasProvider } from '../src/estado/PreferenciasContext'
import { Rotas } from '../src/App'

/** Renderiza o app inteiro numa rota, com as preferências já salvas no localStorage. */
export function renderizarEm(rota: string) {
  return render(
    <PreferenciasProvider>
      <MemoryRouter initialEntries={[rota]}>
        <Rotas />
      </MemoryRouter>
    </PreferenciasProvider>,
  )
}
