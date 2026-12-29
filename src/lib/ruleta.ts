/** Devuelve un número en [0, 1), como Math.random. */
export type Rng = () => number

const VUELTAS_COMPLETAS = 15
const MARGEN_SECTOR = 0.1

/** Módulo que siempre devuelve un valor positivo. */
function modulo(valor: number, divisor: number): number {
  return ((valor % divisor) + divisor) % divisor
}

/** Sorteo ponderado: devuelve el índice ganador. Un peso 0 nunca sale. */
export function elegirIndice(pesos: readonly number[], rng: Rng = Math.random): number {
  if (pesos.length === 0) {
    throw new Error('La lista de pesos está vacía.')
  }
  if (pesos.some((peso) => !Number.isFinite(peso) || peso < 0)) {
    throw new Error('Los pesos deben ser números finitos y no negativos.')
  }
  const total = pesos.reduce((suma, peso) => suma + peso, 0)
  if (total === 0 || !Number.isFinite(total)) {
    throw new Error('La suma de los pesos debe ser finita y mayor que 0.')
  }

  let restante = rng() * total
  let ultimoPosible = -1
  for (const [indice, peso] of pesos.entries()) {
    if (peso === 0) continue
    if (restante < peso) return indice
    restante -= peso
    ultimoPosible = indice
  }
  // Solo se llega aquí por redondeo: se usa el último sector con peso positivo.
  return ultimoPosible
}

/**
 * Rotación (en grados, sentido horario) que deja el sector `indice` bajo la flecha:
 * 15 vueltas completas más lo que falte, parando entre el 10% y el 90% del sector.
 */
export function calcularRotacion(
  rotacionActual: number,
  indice: number,
  totalSectores: number,
  rng: Rng = Math.random,
): number {
  const angulo = 360 / totalSectores
  const fraccion = MARGEN_SECTOR + rng() * (1 - 2 * MARGEN_SECTOR)
  // Al girar la rueda R grados en sentido horario, bajo la flecha queda su ángulo -R.
  const destino = -(indice + fraccion) * angulo
  return rotacionActual + VUELTAS_COMPLETAS * 360 + modulo(destino - rotacionActual, 360)
}

/** Índice del sector que queda bajo la flecha con la rotación dada. */
export function indiceEnFlecha(rotacion: number, totalSectores: number): number {
  const angulo = 360 / totalSectores
  return Math.floor(modulo(-rotacion, 360) / angulo) % totalSectores
}
