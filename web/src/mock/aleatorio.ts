/** Gerador pseudoaleatório determinístico (mulberry32). Mesma semente → mesma sequência. */
export interface Aleatorio {
  proximo(): number
  inteiro(min: number, max: number): number
  real(min: number, max: number): number
  escolher<T>(lista: readonly T[]): T
  normal(media: number, desvio: number): number
  chance(probabilidade: number): boolean
}

export function criarAleatorio(semente: number): Aleatorio {
  let estado = semente >>> 0
  const proximo = () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    proximo,
    inteiro: (min, max) => min + Math.floor(proximo() * (max - min + 1)),
    real: (min, max) => min + proximo() * (max - min),
    escolher: (lista) => lista[Math.floor(proximo() * lista.length)],
    normal: (media, desvio) => {
      const u = Math.max(proximo(), 1e-9)
      const v = proximo()
      return media + desvio * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
    },
    chance: (p) => proximo() < p,
  }
}

/** Semente estável derivada de um texto (ex.: id do animal). */
export function sementeDe(texto: string, base = 0): number {
  let h = 2166136261 ^ base
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
