# Ruleta VAAR Barber Club

Ruleta con probabilidades ponderadas, hecha con Vue 3, TypeScript y Vite.
El ganador se sortea antes de animar; la rueda solo gira hasta el sector elegido.

```sh
npm install
npm run dev         # desarrollo
npm test            # pruebas
npm run type-check  # tipos
npm run build       # producción
```

## Cambiar participantes y probabilidades

Edita `nombre`, `hex` y `peso` en `src/config/sectores.ts`. La probabilidad de un participante es su peso entre la suma
de todos los pesos; con peso 0 nunca sale y
aparece como «No elegible».
