// Genera datos derivados. Solo LEE los Markdown de ../redes-cisco; nunca los escribe.
//  - src/app/data/glossary.ts   a partir de referencias/glosario*.md (si la carpeta existe)
//  - public/search-index.json   a partir de las plantillas de las lecciones y los enunciados de los ejercicios
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const refs = join(root, '..', 'redes-cisco', 'referencias');

if (existsSync(refs)) {
  const rows = readdirSync(refs).filter(f => /^glosario.*\.md$/.test(f)).sort().flatMap(f => readFileSync(join(refs, f), 'utf8').split(/\r?\n/)).filter(l => l.startsWith('| **')).map(l => {
    const [a, b, c] = l.split('|').slice(1, 4).map(s => s.trim());
    return {
      term: a.match(/\*\*(.+?)\*\*/)[1],
      alt: (a.match(/\((.+?)\)/)?.[1] ?? '').replace(/\*/g, ''),
      extra: a.includes('†'),
      def: b.replace(/\*/g, '').replace(/([^.!?])$/, '$1.'),
      source: c.match(/\/([^/]+\.md)\)/)[1],
      dir: c.match(/(modulo-[^/]+)\//)[1],
    };
  });
  const twice = rows.map(r => r.term).filter((t, i, all) => all.indexOf(t) !== i);
  if (twice.length) throw new Error(`Términos repetidos en el glosario: ${twice.join(', ')}`);
  writeFileSync(join(root, 'src/app/data/glossary.ts'),
    `// Generado por scripts/generate.mjs. No editar a mano.\nexport interface Term { term: string; alt: string; extra: boolean; def: string; source: string; dir: string }\nexport const GLOSSARY: Term[] = ${JSON.stringify(rows, null, 1)};\n`);
  console.log(`glosario: ${rows.length} términos`);
}

const dir = join(root, 'src/app/lessons');
const text = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#123;/g, '{').replace(/&#125;/g, '}').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:)»])/g, '$1').trim();
const index = readdirSync(dir).filter(f => f.endsWith('.html')).flatMap(f => {
  const html = readFileSync(join(dir, f), 'utf8');
  return [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2 |$)/g)]
    .map(([, id, h, body]) => ({ s: f.replace('.html', ''), id, h: text(h), t: text(body) }));
});
// Ejercicios: se indexan los enunciados, nunca las respuestas.
const sets = join(root, 'src/app/exercises');
const { tag } = await import(pathToFileURL(join(root, 'src/app/data/practice.ts')).href);
const LEVELS = { basico: 'básico', intermedio: 'intermedio', avanzado: 'avanzado' };
for (const f of readdirSync(sets).filter(f => /^modulo-\d+\.ts$/.test(f)).sort()) {
  const { SET } = await import(pathToFileURL(join(sets, f)).href), s = `ejercicios-${tag(f.match(/\d+/)[0])}`;
  for (const [id, name] of Object.entries(LEVELS)) index.push({ s, id, h: `Ejercicios, nivel ${name}`, t: SET[id].map(x => x.q.replace(/`/g, '')).join(' ') });
}
writeFileSync(join(root, 'public/search-index.json'), JSON.stringify(index));
console.log(`búsqueda: ${index.length} secciones`);
