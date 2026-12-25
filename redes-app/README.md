# Redes, desde el bit

Sitio sobre fundamentos de redes, hecho con Angular: una portada, 77 páginas de teoría, 68 de ampliación y práctica, 34 visuales e interactivas, y un glosario con búsqueda, filtro por módulo y salto por letra. Amplía los apuntes en Markdown de `../redes-cisco`, que se usan solo como fuente y nunca se modifican.

## Uso

```
npm install
npm start        # desarrollo, en http://localhost:4200
npm run build    # producción, en dist/redes-app/browser
```

En producción, el servidor debe devolver `index.html` para las rutas que no sean archivos.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/app/lessons` | Una página por tema: `<slug>.html` con el texto y `<slug>.ts` con sus datos |
| `src/app/labs` | Simuladores que se usan dentro de las páginas |
| `src/app/ui` | Piezas comunes: marco de página, mapas de red, secuencias, líneas de tiempo, código, búsqueda |
| `src/app/data/curriculum.ts` | Módulos y páginas: orden, títulos y textos |
| `src/app/data/practice.ts` | Capítulos de «Ampliar y practicar»: se agregan al final de cada módulo |
| `src/app/data/visual.ts` | Capítulos de «Ver y experimentar»: dos por módulo |
| `src/app/viz` | Animaciones, modelos 3D y simulaciones: un archivo por módulo y el motor que comparten |
| `src/app/exercises` | Un archivo por módulo con sus ejercicios, datos clave y confusiones frecuentes |
| `src/app/core/drills.ts` | Generadores de ejercicios al azar: subredes, binario, rutas, puertos |
| `scripts/generate.mjs` | Genera el glosario (leyendo `../redes-cisco/referencias/glosario*.md`) y el índice de búsqueda |

`npm start` y `npm run build` ejecutan el generador antes de empezar. Si cambias una página con el servidor abierto, corre `npm run generate` para actualizar la búsqueda.

## Agregar una página

1. Añade la entrada en `data/curriculum.ts`.
2. Crea `lessons/<slug>.ts`, que exporta `Page`, y `lessons/<slug>.html`, envuelto en `<app-lesson slug="...">`.
3. Registra el `import()` en `app.routes.ts`.

Cada `<h2 id="...">` aparece en el índice de la página y en la búsqueda. `<app-note kind="precision">` aclara errores frecuentes.

## Agregar ejercicios

Cada módulo tiene cuatro capítulos adicionales: uno de profundización, uno de casos resueltos, los ejercicios y un repaso con prueba. Los dos últimos salen de `exercises/modulo-NN.ts`. Para sumar un ejercicio, añade un objeto a `basico`, `intermedio` o `avanzado`:

```ts
{ k: 'opcion', q: '¿Qué averigua ARP?', ok: 'La MAC de una IP', no: [['El nombre de una IP', 'Eso lo hace DNS.']], why: 'Explicación.' }
```

Los tipos (`opcion`, `varias`, `vf`, `relacionar`, `ordenar`, `completar` y `abierta`) están en `core/exercise.ts`. Las opciones se mezclan en pantalla, así que un texto no debe mencionar su posición. Cada enunciado debe entenderse solo, porque la prueba del repaso los elige al azar. El avance se guarda por posición en el navegador: agrega los ejercicios nuevos al final de su nivel.

## Agregar una visualización

Cada una es un objeto creado con `viz()` en `viz/mNN.ts`, y se muestra con `<app-viz [def]="viz" />`. Separa el modelo de su dibujo:

- `init` y `tick` calculan el estado, sin dibujar nada. Así se puede comprobar con números.
- `draw` lo dibuja en 2D (`viz/pen.ts`, posiciones de 0 a 100) o `scene` en 3D (`viz/stage.ts`, con equipos y cables listos).
- `ctl` define los controles; `steps`, las etapas de una secuencia; `parts`, las piezas que se pueden tocar; `out` y `say`, las mediciones y la explicación del momento.

El 3D usa [three.js](https://threejs.org), que se descarga solo al abrir una página con una escena. Los colores salen del tema del sitio, el dibujo se detiene cuando no está a la vista y empieza en pausa si el sistema pide menos movimiento. Los continentes del globo provienen de Natural Earth, de dominio público.

## Agregar un módulo

Añade un objeto a `THEORY` en `data/curriculum.ts`, con `icon` (un nombre de `ICONS`), `summary` y sus páginas, y sus capítulos de práctica en `data/practice.ts` y `exercises/`, y los visuales en `data/visual.ts`. La tarjeta de la portada y el índice lateral salen de ahí. Los cuatro colores se repiten a partir del quinto. Sus términos van en un archivo nuevo, `referencias/glosario-modulo-NN.md`, con la misma tabla que los demás.
