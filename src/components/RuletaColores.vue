<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import type { Sector } from '../config/sectores'

const props = defineProps<{
  sectores: readonly Sector[]
  rotacion: number
  girando: boolean
  duracionMs: number
  mensaje: string
  /** Cambia en cada tiro para que se anuncie también un resultado repetido. */
  numeroGiro: number
}>()

const emit = defineEmits<{ girar: []; fin: [] }>()

const RADIO = 97

function punto(grados: number, radio: number) {
  const rad = (grados * Math.PI) / 180
  return `${(Math.sin(rad) * radio).toFixed(3)} ${(-Math.cos(rad) * radio).toFixed(3)}`
}

function esClaro(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
  return 0.299 * r + 0.587 * g + 0.114 * b > 140
}

function colorTexto(sector: Sector) {
  if (esClaro(sector.hex)) return '#111111'
  return '#f0d48a'
}

const porciones = computed(() => {
  const angulo = 360 / props.sectores.length
  return props.sectores.map((sector, i) => ({
    ...sector,
    trazo: `M0 0 L${punto(i * angulo, RADIO)} A${RADIO} ${RADIO} 0 0 1 ${punto((i + 1) * angulo, RADIO)} Z`,
    giro: `rotate(${(i + 0.5) * angulo})`,
    texto: colorTexto(sector),
  }))
})

const descripcion = computed(
  () =>
    `Ruleta con ${props.sectores.length} participantes: ` +
    props.sectores.map((s) => (s.peso === 0 ? `${s.nombre}` : s.nombre)).join(', '),
)

// Un botón deshabilitado pierde el foco: se le devuelve al terminar el giro.
const boton = useTemplateRef('boton')
let teniaFoco = false
watch(
  () => props.girando,
  async (girando) => {
    if (girando) {
      teniaFoco = document.activeElement === boton.value
      return
    }
    await nextTick()
    if (teniaFoco && document.activeElement === document.body) {
      boton.value?.focus({ preventScroll: true })
    }
  },
)
</script>

<template>
  <div class="ruleta">
    <div class="marco">
      <div class="disco">
        <svg
          class="rueda"
          viewBox="-100 -100 200 200"
          role="img"
          :aria-label="descripcion"
          :style="{ transform: `rotate(${rotacion}deg)`, transitionDuration: `${duracionMs}ms` }"
          @transitionend.self="emit('fin')"
        >
          <g v-for="porcion in porciones" :key="porcion.id">
            <path class="sector" :d="porcion.trazo" :fill="porcion.hex" />
            <g :transform="porcion.giro" :fill="porcion.texto">
              <text class="nombre" y="-64">{{ porcion.nombre }}</text>
              <!-- <text v-if="porcion.peso === 0" class="aviso" y="-52.5">No elegible</text> -->
            </g>
          </g>
          <circle class="aro" :r="RADIO" />
        </svg>
      </div>
      <svg class="centro" viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="22" />
        <text>VAAR</text>
      </svg>
      <svg class="flecha" viewBox="0 0 40 43" aria-hidden="true">
        <path d="M0 0 H40 L20 43 Z" />
      </svg>
    </div>

    <p class="resultado" aria-live="polite" aria-atomic="true">
      <span :key="numeroGiro">{{ mensaje }}</span>
    </p>

    <button ref="boton" class="boton boton-principal" type="button" :disabled="girando" @click="emit('girar')">
      GIRAR RULETA
    </button>
  </div>
</template>

<style scoped>
.ruleta {
  display: grid;
  justify-items: center;
}

.marco {
  position: relative;
  width: min(100%, max(18rem, 52svh));
  padding-top: 1rem;
}

/* Recorta las esquinas de la caja SVG, que al girar causarían scroll horizontal. */
.disco {
  overflow: hidden;
  border-radius: 50%;
}

.rueda {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.2, 1);
}

.sector {
  stroke: var(--dorado-claro);
  stroke-width: 1.3;
  stroke-linejoin: round;
}

.aro {
  fill: none;
  stroke: var(--dorado);
  stroke-width: 4;
}

text {
  text-anchor: middle;
  dominant-baseline: central;
}

.nombre {
  font-size: 13px;
  font-weight: 700;
}

.aviso {
  font-family: var(--sans);
  font-size: 7px;
}

.centro {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  aspect-ratio: 1;
  pointer-events: none;
}

.centro circle {
  fill: var(--superficie);
  stroke: var(--dorado);
  stroke-width: 1.8;
}

.centro text {
  fill: var(--dorado);
  font-size: 9.5px;
  font-weight: 700;
}

.flecha {
  position: absolute;
  top: 0.25rem;
  left: 50%;
  width: 9.6%;
  transform: translateX(-50%);
  fill: #fbd987;
}

.resultado {
  min-height: 1.4em;
  margin-block: 1.75rem 1.1rem;
  color: var(--dorado);
  font-size: clamp(1.75rem, 7vw, 2.25rem);
  line-height: 1.3;
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .rueda {
    transition: none;
  }
}
</style>
