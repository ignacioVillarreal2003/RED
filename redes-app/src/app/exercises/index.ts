import type { ExerciseSet } from '../core/exercise';

/** Los ejercicios de cada módulo se descargan solo cuando se usan. */
export const EXERCISES: Record<number, () => Promise<ExerciseSet>> = {
  1: () => import('./modulo-01').then(m => m.SET),
  2: () => import('./modulo-02').then(m => m.SET),
  3: () => import('./modulo-03').then(m => m.SET),
  4: () => import('./modulo-04').then(m => m.SET),
  5: () => import('./modulo-05').then(m => m.SET),
  6: () => import('./modulo-06').then(m => m.SET),
  7: () => import('./modulo-07').then(m => m.SET),
  8: () => import('./modulo-08').then(m => m.SET),
  9: () => import('./modulo-09').then(m => m.SET),
  10: () => import('./modulo-10').then(m => m.SET),
  11: () => import('./modulo-11').then(m => m.SET),
  12: () => import('./modulo-12').then(m => m.SET),
  13: () => import('./modulo-13').then(m => m.SET),
  14: () => import('./modulo-14').then(m => m.SET),
  15: () => import('./modulo-15').then(m => m.SET),
  16: () => import('./modulo-16').then(m => m.SET),
  17: () => import('./modulo-17').then(m => m.SET),
  201: () => import('./modulo-201').then(m => m.SET),
  202: () => import('./modulo-202').then(m => m.SET),
  203: () => import('./modulo-203').then(m => m.SET),
  204: () => import('./modulo-204').then(m => m.SET),
  205: () => import('./modulo-205').then(m => m.SET),
  206: () => import('./modulo-206').then(m => m.SET),
  207: () => import('./modulo-207').then(m => m.SET),
};
