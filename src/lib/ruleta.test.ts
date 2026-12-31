import { describe, expect, it } from 'vitest'
import { sectores } from '../config/sectores'
import { calcularRotacion, elegirIndice, indiceEnFlecha, type Rng } from './ruleta'

/** Generador mulberry32: misma semilla, misma secuencia. */
function crearRng(semilla: number): Rng {
  let estado = semilla
  return () => {
    estado = (estado + 0x6d2b79f5) | 0
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pesos = sectores.map((sector) => sector.peso)
const BETO = sectores.findIndex((sector) => sector.id === 'beto')
const RNG_MAXIMO = 0.999999999

describe('sectores', () => {
  it('tiene a los 7 participantes en orden y solo Beto pesa 0', () => {
    expect(sectores.map((sector) => sector.id)).toEqual([
      'beto', 'esme', 'faby', 'monze', 'angel', 'dany', 'nati',
    ])
    expect(pesos).toEqual([0, 1, 1, 1, 1, 1, 1])
  })
})

describe('elegirIndice', () => {
  it('en 100,000 sorteos Beto sale 0 veces y los demás cerca de 1/6', () => {
    const tiros = 100_000
    const rng = crearRng(12345)
    const conteos = sectores.map(() => 0)
    for (let i = 0; i < tiros; i++) {
      const indice = elegirIndice(pesos, rng)
      conteos[indice] = conteos[indice]! + 1
    }

    expect(conteos[BETO]).toBe(0)
    conteos.forEach((conteo, indice) => {
      if (indice !== BETO) expect(Math.abs(conteo / tiros - 1 / 6)).toBeLessThan(0.01)
    })
  })

  it('con valores límite del rng nunca sale Beto', () => {
    expect(elegirIndice(pesos, () => 0)).toBe(1)
    expect(elegirIndice(pesos, () => RNG_MAXIMO)).toBe(6)
  })

  it('omite el peso 0 en cualquier posición con valores límite', () => {
    for (let cero = 0; cero < 7; cero++) {
      const lista = Array.from({ length: 7 }, (_, i) => (i === cero ? 0 : 1))
      for (const valor of [0, RNG_MAXIMO]) {
        expect(elegirIndice(lista, () => valor)).not.toBe(cero)
      }
    }
  })

  it('en la frontera exacta alrededor de un peso 0 elige a sus vecinos', () => {
    expect(elegirIndice([1, 0, 1], () => 0.5)).toBe(2)
    expect(elegirIndice([1, 0, 1], () => 0.499999)).toBe(0)
  })

  it.each([
    ['lista vacía', []],
    ['peso negativo', [1, -1, 2]],
    ['NaN', [1, NaN]],
    ['infinito', [1, Infinity]],
    ['suma 0', [0, 0]],
  ])('lanza error con %s', (_caso, invalidos) => {
    expect(() => elegirIndice(invalidos)).toThrow(Error)
  })
})

describe('calcularRotacion', () => {
  const total = sectores.length
  const indices = sectores.map((_, indice) => indice)

  it.each(indices)('deja el sector %i bajo la flecha en giros consecutivos', (ganador) => {
    const rng = crearRng(ganador + 1)
    let rotacion = 0
    for (let giro = 0; giro < 50; giro++) {
      // Alterna con otro sector para partir de posiciones distintas.
      for (const indice of [ganador, Math.floor(rng() * total)]) {
        const siguiente = calcularRotacion(rotacion, indice, total, rng)
        expect(siguiente).toBeGreaterThan(rotacion)
        expect(indiceEnFlecha(siguiente, total)).toBe(indice)
        rotacion = siguiente
      }
    }
  })

  it('avanza entre 15 y 16 vueltas y para entre el 10% y el 90% del sector', () => {
    const angulo = 360 / total
    for (const indice of indices) {
      for (const [valor, fraccion] of [[0, 0.1], [0.5, 0.5], [RNG_MAXIMO, 0.9]] as const) {
        const actual = 1234.5
        const rotacion = calcularRotacion(actual, indice, total, () => valor)
        expect(rotacion - actual).toBeGreaterThanOrEqual(15 * 360)
        expect(rotacion - actual).toBeLessThan(16 * 360)
        const anguloEnFlecha = 360 - (rotacion % 360)
        expect(anguloEnFlecha / angulo - indice).toBeCloseTo(fraccion, 6)
      }
    }
  })
})

describe('indiceEnFlecha', () => {
  it('recorre los sectores en orden inverso al girar en sentido horario', () => {
    expect(indiceEnFlecha(0, 7)).toBe(0)
    expect(indiceEnFlecha(1, 7)).toBe(6)
    expect(indiceEnFlecha(359, 7)).toBe(0)
  })
})
