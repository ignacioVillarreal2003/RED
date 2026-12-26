import { GLOSSARY } from './glossary';
import { LESSONS, LessonRef } from './curriculum';
import { OWN } from './course-2';

/** Un término con la página que lo explica. */
export interface TermRef { term: string; alt: string; def: string; page: LessonRef }

/**
 * Todos los términos del sitio. Los del primer curso se generan a partir de los Markdown (`glossary.ts`);
 * los de los demás se escriben junto a los datos de su curso, con el `slug` de la página que los explica.
 */
export const TERMS: TermRef[] = [
  ...GLOSSARY.map(g => ({ term: g.term, alt: g.alt, def: g.def, page: LESSONS.find(l => l.source === g.source && l.module.dir === g.dir)! })),
  ...OWN.map(([term, alt, def, slug]) => ({ term, alt, def, page: LESSONS.find(l => l.slug === slug)! })),
];
