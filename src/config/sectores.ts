export interface Sector {
  id: string
  nombre: string
  hex: string
  /**
   * Peso relativo en el sorteo: probabilidad = peso / suma de pesos.
   * Con 0 nunca sale, y la ruleta lo muestra como «No elegible».
   */
  peso: number
}

/** En sentido horario, empezando arriba. */
export const sectores: readonly Sector[] = [
  { id: 'beto', nombre: 'Beto', hex: '#222222', peso: 0 },
  { id: 'esme', nombre: 'Esme', hex: '#222222', peso: 1 },
  { id: 'faby', nombre: 'Faby', hex: '#222222', peso: 1 },
  { id: 'monze', nombre: 'Monze', hex: '#222222', peso: 1 },
  { id: 'angel', nombre: 'Ángel', hex: '#222222', peso: 1 },
  { id: 'dany', nombre: 'Dany', hex: '#222222', peso: 1 },
  { id: 'nati', nombre: 'Nati', hex: '#222222', peso: 1 },
]
