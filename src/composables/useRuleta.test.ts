import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, type EffectScope } from 'vue'
import { sectores } from '../config/sectores'
import { indiceEnFlecha } from '../lib/ruleta'
import { useRuleta } from './useRuleta'

describe('useRuleta', () => {
  let scope: EffectScope

  function crear(movimientoReducido = false) {
    vi.stubGlobal('matchMedia', () => ({ matches: movimientoReducido }))
    return scope.run(() => useRuleta(sectores))!
  }

  beforeEach(() => {
    vi.useFakeTimers()
    scope = effectScope()
  })
  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('no muestra el resultado hasta que termina la animación', () => {
    const ruleta = crear()
    ruleta.girar()
    vi.advanceTimersByTime(3999)
    expect(ruleta.girando.value).toBe(true)
    expect(ruleta.resultado.value).toBeNull()

    ruleta.terminarGiro()
    expect(ruleta.girando.value).toBe(false)
    expect(ruleta.resultado.value).toBe(indiceEnFlecha(ruleta.rotacion.value, sectores.length))

    vi.runAllTimers()
    expect(ruleta.historial.value).toHaveLength(1)
  })

  it('ignora otro giro mientras está girando', () => {
    const ruleta = crear()
    ruleta.girar()
    const rotacion = ruleta.rotacion.value
    ruleta.girar()
    expect(ruleta.rotacion.value).toBe(rotacion)
  })

  it('se desbloquea aunque nunca llegue transitionend', () => {
    const ruleta = crear()
    ruleta.girar()
    vi.runAllTimers()
    expect(ruleta.girando.value).toBe(false)
    expect(ruleta.historial.value).toHaveLength(1)
  })

  it('con movimiento reducido da el resultado al instante', () => {
    const ruleta = crear(true)
    ruleta.girar()
    ruleta.girar()
    expect(ruleta.girando.value).toBe(false)
    expect(ruleta.resultado.value).not.toBeNull()
    expect(ruleta.historial.value).toHaveLength(2)
  })
})
