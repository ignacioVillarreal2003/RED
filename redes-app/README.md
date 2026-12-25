# Redes, desde el bit

Sitio sobre fundamentos de redes, hecho con Angular: una portada, 77 páginas de contenido y un glosario con búsqueda, filtro por módulo y salto por letra. Amplía los apuntes en Markdown de `../redes-cisco`, que se usan solo como fuente y nunca se modifican.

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
| `scripts/generate.mjs` | Genera el glosario (leyendo `../redes-cisco/referencias/glosario*.md`) y el índice de búsqueda |

`npm start` y `npm run build` ejecutan el generador antes de empezar. Si cambias una página con el servidor abierto, corre `npm run generate` para actualizar la búsqueda.

## Agregar una página

1. Añade la entrada en `data/curriculum.ts`.
2. Crea `lessons/<slug>.ts`, que exporta `Page`, y `lessons/<slug>.html`, envuelto en `<app-lesson slug="...">`.
3. Registra el `import()` en `app.routes.ts`.

Cada `<h2 id="...">` aparece en el índice de la página y en la búsqueda. `<app-note kind="precision">` aclara errores frecuentes.

## Agregar un módulo

Añade un objeto a `MODULES` en `data/curriculum.ts`, con `icon` (un nombre de `ICONS`), `summary` y sus páginas. La tarjeta de la portada y el índice lateral salen de ahí. Los cuatro colores se repiten a partir del quinto. Sus términos van en un archivo nuevo, `referencias/glosario-modulo-NN.md`, con la misma tabla que los demás.
