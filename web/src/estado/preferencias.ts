import {
  BLOCOS_INICIO_DONO,
  TIPOS_ITEM_DIA,
  type Gravidade,
  type Preferencias,
} from '../domain/tipos'

const CHAVE = 'sistema-agro:preferencias'

function padrao(): Preferencias {
  return {
    perfil: null,
    tema: 'claro',
    listaVet: { tiposAtivos: [...TIPOS_ITEM_DIA], gravidadeMinima: 'baixa' },
    inicioDono: { blocosVisiveis: [...BLOCOS_INICIO_DONO] },
  }
}

const GRAVIDADES: Gravidade[] = ['alta', 'media', 'baixa']

/** Lê as preferências do navegador. Nunca lança erro: na dúvida, devolve o padrão. */
export function lerPreferencias(): Preferencias {
  const base = padrao()
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (!bruto) return base
    const salvo = JSON.parse(bruto) as Partial<Preferencias>
    return {
      perfil: salvo.perfil === 'dono' || salvo.perfil === 'veterinario' ? salvo.perfil : null,
      tema: salvo.tema === 'escuro' ? 'escuro' : 'claro',
      listaVet: {
        tiposAtivos: Array.isArray(salvo.listaVet?.tiposAtivos)
          ? salvo.listaVet.tiposAtivos.filter((t) => TIPOS_ITEM_DIA.includes(t))
          : base.listaVet.tiposAtivos,
        gravidadeMinima: GRAVIDADES.includes(salvo.listaVet?.gravidadeMinima as Gravidade)
          ? (salvo.listaVet!.gravidadeMinima as Gravidade)
          : 'baixa',
      },
      inicioDono: {
        blocosVisiveis: Array.isArray(salvo.inicioDono?.blocosVisiveis)
          ? salvo.inicioDono.blocosVisiveis.filter((b) => BLOCOS_INICIO_DONO.includes(b))
          : base.inicioDono.blocosVisiveis,
      },
    }
  } catch {
    return base
  }
}

/** Grava as preferências completas. Falhas do navegador são ignoradas. */
export function gravarPreferencias(p: Preferencias): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p))
  } catch {
    // navegador sem armazenamento: a preferência vale só até recarregar
  }
}

/** Salva parte das preferências, mesclando com o que está gravado. */
export function salvarPreferencias(parcial: Partial<Preferencias>): Preferencias {
  const novas = { ...lerPreferencias(), ...parcial }
  gravarPreferencias(novas)
  return novas
}
