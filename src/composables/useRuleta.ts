import { onScopeDispose, readonly, ref } from 'vue'
import type { Sector } from '../config/sectores'
import { calcularRotacion, elegirIndice } from '../lib/ruleta'

export const DURACION_GIRO_MS = 7000
/** Margen del temporizador de respaldo, por si `transitionend` nunca llega. */
const MARGEN_RESPALDO_MS = 250

export function useRuleta(sectores: readonly Sector[]) {
  // Empieza con el primer sector centrado bajo la flecha.
  const rotacion = ref(-180 / sectores.length)
  const girando = ref(false)
  /** Índice del último sector ganador; null mientras gira o si no hay tiros. */
  const resultado = ref<number | null>(null)
  /** Índices ganadores, del más antiguo al más reciente. */
  const historial = ref<number[]>([])

  let ganadorPendiente: number | null = null
  let respaldo: ReturnType<typeof setTimeout> | undefined

  function girar() {
    if (girando.value) return

    const ganador = elegirIndice(sectores.map((sector) => sector.peso))
    ganadorPendiente = ganador
    resultado.value = null
    rotacion.value = calcularRotacion(rotacion.value, ganador, sectores.length)

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      terminarGiro()
      return
    }
    girando.value = true
    respaldo = setTimeout(terminarGiro, DURACION_GIRO_MS + MARGEN_RESPALDO_MS)
  }

  /** Publica el resultado. La rueda la llama al acabar la animación; repetirla no hace nada. */
  function terminarGiro() {
    if (ganadorPendiente === null) return
    clearTimeout(respaldo)
    resultado.value = ganadorPendiente
    historial.value.push(ganadorPendiente)
    ganadorPendiente = null
    girando.value = false
  }

  onScopeDispose(() => clearTimeout(respaldo))

  return {
    rotacion: readonly(rotacion),
    girando: readonly(girando),
    resultado: readonly(resultado),
    historial: readonly(historial),
    girar,
    terminarGiro,
  }
}
