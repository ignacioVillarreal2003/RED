# Redes, desde el bit

Sitio sobre fundamentos de redes, hecho con Angular: dos cursos, 146 páginas de teoría, 96 de ampliación y práctica, 48 visuales e interactivas, y un glosario con búsqueda, filtro por módulo y salto por letra. Amplía los apuntes en Markdown de `../redes-cisco`, que se usan solo como fuente y nunca se modifican.

## Uso

```
npm install
npm start        # desarrollo, en http://localhost:4200
npm run build    # producción, en dist/redes-app/browser
npm run test:sim # pruebas del simulador y de las 72 prácticas
```

En producción, el servidor debe devolver `index.html` para las rutas que no sean archivos.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/app/lessons` | Una página por tema: `<slug>.html` con el texto y `<slug>.ts` con sus datos |
| `src/app/labs` | Simuladores que se usan dentro de las páginas |
| `src/app/ui` | Piezas comunes: marco de página, mapas de red, secuencias, líneas de tiempo, código, búsqueda |
| `src/app/data/curriculum.ts` | Los cursos, y los módulos y páginas del primero: orden, títulos y textos |
| `src/app/data/course-2.ts` | Módulos, páginas y términos del segundo curso |
| `src/app/data/terms.ts` | Todos los términos del glosario, de los dos cursos |
| `src/app/data/practice.ts` | Capítulos de «Ampliar y practicar»: se agregan al final de cada módulo |
| `src/app/data/visual.ts` | Capítulos de «Ver y experimentar»: dos por módulo |
| `src/app/viz` | Animaciones, modelos 3D y simulaciones: un archivo por módulo y el motor que comparten |
| `src/app/exercises` | Un archivo por módulo con sus ejercicios, datos clave y confusiones frecuentes |
| `src/app/core/drills.ts` | Generadores de ejercicios al azar: subredes, binario, rutas, puertos |
| `src/app/sim` | Laboratorio de redes: simulador, prácticas y su interfaz |
| `tests` | Pruebas del simulador y de las prácticas |
| `scripts/generate.mjs` | Genera el glosario (leyendo `../redes-cisco/referencias/glosario*.md`) y el índice de búsqueda |

`npm start` y `npm run build` ejecutan el generador antes de empezar. Si cambias una página con el servidor abierto, corre `npm run generate` para actualizar la búsqueda.

## Agregar una página

1. Añade la entrada en `data/curriculum.ts` o en el archivo de su curso, como `data/course-2.ts`.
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

## Laboratorio de redes

Está en `/laboratorio` (redes propias) y `/laboratorios` (72 prácticas: tres por módulo). Es independiente del resto del sitio y se descarga solo al abrirlo.

| Carpeta | Contenido |
|---|---|
| `sim/engine` | El simulador, sin Angular: equipos, cables, conmutación, ARP, IPv4 e IPv6, TCP, servicios, enrutamiento y línea de comandos |
| `sim/labs` | Las prácticas, un archivo por módulo, y las piezas para describirlas (`kit.ts`) |
| `sim/ui` | Lienzo, propiedades, terminal, eventos, guía de la práctica y catálogo |

El motor avanza por eventos en tiempo simulado. Cada trama pasa de verdad por los equipos: nada de lo que se ve está grabado. Lo que hace y lo que no hace está en `sim/ui/scope.ts`, que es también lo que muestra el botón «Alcance». Si agregas o quitas una función, actualiza ese archivo.

Las órdenes de IOS se declaran en `engine/ios.ts` con una gramática corta. De ahí salen las abreviaturas, el autocompletado con Tab y la ayuda con `?`.

### Agregar una práctica

Añade un objeto a `LABS` en `sim/labs/mNN.ts`. La topología se escribe en texto (`dev`, `wire`, `cfg`), y `sol` contiene los pasos que la resuelven. Cada consigna tiene un `check` que prueba la red en una copia, con pings, páginas o consultas reales:

```ts
{ text: 'PC1 debe llegar a SRV.', check: c => c.ping('PC1', 'SRV'), hints: ['Mira la puerta de enlace.'] }
```

`npm run test:sim` comprueba que la práctica no empiece resuelta, que cada consigna pendiente explique por qué falla, y que `sol` la complete. El avance se guarda por `id`: no lo cambies.

## Cursos y módulos

Los cursos están en `COURSES`, en `data/curriculum.ts`. El número de un módulo lo identifica en todo el sitio: del 1 al 17 en el primer curso, y desde 201 en el segundo (201 es el módulo 1 del curso 2, 202 el módulo 2). `courseOf` y `place` separan las dos partes, y las direcciones usan `modulo-6` o `curso-2-modulo-1`. No cambies un número: el avance se guarda con él.

### Agregar un módulo al segundo curso

1. En `data/course-2.ts`, añade el módulo a `THEORY_2`, con `icon` (un nombre de `ICONS`), `summary` y sus páginas, y sus términos a `OWN`.
2. Añade sus capítulos en `data/practice.ts` (profundización y casos) y `data/visual.ts` (dos visuales).
3. Crea sus páginas y regístralas en `app.routes.ts`.
4. Crea `exercises/modulo-NNN.ts` y `sim/labs/mNNN.ts` (tres prácticas), y regístralos en el `index.ts` de cada carpeta.

La portada, la página del curso, el índice lateral, la búsqueda, el glosario y el catálogo de laboratorios salen de ahí. `npm run test:sim` avisa si faltan prácticas, si un término se repite o si enlaza una página que no existe.

En el primer curso los módulos van en `THEORY`, y sus términos se generan desde `referencias/glosario-modulo-NN.md`.
