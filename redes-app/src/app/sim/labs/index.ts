import type { Practice } from './kit';

/** Prácticas de cada módulo. Cada archivo se descarga solo cuando hace falta. */
export const LABS: Record<number, () => Promise<Practice[]>> = {
  1: () => import('./m01').then(m => m.LABS),
  2: () => import('./m02').then(m => m.LABS),
  3: () => import('./m03').then(m => m.LABS),
  4: () => import('./m04').then(m => m.LABS),
  5: () => import('./m05').then(m => m.LABS),
  6: () => import('./m06').then(m => m.LABS),
  7: () => import('./m07').then(m => m.LABS),
  8: () => import('./m08').then(m => m.LABS),
  9: () => import('./m09').then(m => m.LABS),
  10: () => import('./m10').then(m => m.LABS),
  11: () => import('./m11').then(m => m.LABS),
  12: () => import('./m12').then(m => m.LABS),
  13: () => import('./m13').then(m => m.LABS),
  14: () => import('./m14').then(m => m.LABS),
  15: () => import('./m15').then(m => m.LABS),
  16: () => import('./m16').then(m => m.LABS),
  17: () => import('./m17').then(m => m.LABS),
  201: () => import('./m201').then(m => m.LABS),
  202: () => import('./m202').then(m => m.LABS),
  203: () => import('./m203').then(m => m.LABS),
  204: () => import('./m204').then(m => m.LABS),
  205: () => import('./m205').then(m => m.LABS),
  206: () => import('./m206').then(m => m.LABS),
  207: () => import('./m207').then(m => m.LABS),
};
export const allLabs = async (): Promise<Practice[]> => (await Promise.all(Object.values(LABS).map(f => f()))).flat();
