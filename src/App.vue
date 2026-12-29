<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import RuletaColores from './components/RuletaColores.vue'
import { DURACION_GIRO_MS, useRuleta } from './composables/useRuleta'
import { sectores } from './config/sectores'

const { rotacion, girando, resultado, historial, girar, terminarGiro } = useRuleta(sectores)

const mensaje = computed(() => {
  if (girando.value) return 'Girando…'
  if (resultado.value === null) return '¡Mucha suerte!'
  return `¡Ganó ${sectores[resultado.value]?.nombre}!`
})

const noElegibles = sectores.filter((sector) => sector.peso === 0).map((sector) => sector.nombre)

// Algunos navegadores (p. ej. Safari en iPhone) no la permiten: ahí se oculta el botón.
const admitePantallaCompleta = document.fullscreenEnabled
const enPantallaCompleta = ref(false)

function actualizarPantalla() {
  enPantallaCompleta.value = document.fullscreenElement !== null
}

async function alternarPantallaCompleta() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    // El navegador rechazó el cambio: la ruleta sigue funcionando igual.
  }
}

onMounted(() => document.addEventListener('fullscreenchange', actualizarPantalla))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', actualizarPantalla))
</script>

<template>
  <main>
    <header>
      <h1>
        <span class="marca">VAAR</span>
        <span class="club">BARBER CLUB</span>
      </h1>
      <p class="sorteo">SORTEO 2026</p>
      <p class="premio">SMART TV 40″</p>
    </header>

    <RuletaColores
      :sectores="sectores"
      :rotacion="rotacion"
      :girando="girando"
      :duracion-ms="DURACION_GIRO_MS"
      :mensaje="mensaje"
      :numero-giro="historial.length"
      @girar="girar"
      @fin="terminarGiro"
    />

    <button
      v-if="admitePantallaCompleta"
      class="boton boton-secundario"
      type="button"
      @click="alternarPantallaCompleta"
    >
      {{ enPantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa' }}
    </button>

    <!-- <p v-if="noElegibles.length" class="nota">
      {{ noElegibles.join(', ') }} · No elegible para el premio
    </p> -->
  </main>
</template>

<style scoped>
main {
  display: grid;
  align-content: center;
  justify-items: center;
  width: min(100%, 44rem);
  min-height: 100svh;
  margin-inline: auto;
  padding: 1.5rem 1.25rem 2rem;
  background: var(--superficie);
}

main > :deep(.ruleta) {
  width: 100%;
}

header {
  margin-bottom: 1.25rem;
  color: var(--dorado);
  line-height: 1.2;
  text-align: center;
}

h1 {
  font-weight: 400;
}

h1 span {
  display: block;
}

/* El margen compensa el espacio que letter-spacing añade tras la última letra. */
.marca {
  margin-right: -0.18em;
  font-size: 3.25rem;
  letter-spacing: 0.18em;
  line-height: 1.1;
}

.club {
  margin-right: -0.28em;
  font-size: 1rem;
  letter-spacing: 0.28em;
}

.sorteo {
  margin-right: -0.14em;
  color: #f5f5f5;
  font-size: 1.6rem;
  letter-spacing: 0.14em;
}

.premio {
  font-size: 1.5rem;
}

.nota {
  margin-top: 1.5rem;
  color: #cfcfcf;
  font-family: var(--sans);
  font-size: 0.95rem;
  text-align: center;
}
</style>
