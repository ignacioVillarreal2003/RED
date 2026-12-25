import type { IconName } from '../ui/icons';
import type { Pen } from './pen';
import type { Stage } from './stage';

/** Valores de los controles, por `id`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Vals = any;
/** Lo que cada cuadro sabe del entorno. `u`: segundos desde que empezó el paso; `k`: su avance, de 0 a 1. */
export interface Env { t: number; step: number; u: number; k: number; sel: string; w: number; h: number; small: boolean }

/** `reset` vuelve a armar la escena cuando cambia el valor. `if` oculta el control cuando no corresponde. */
interface CtlBase { id: string; label: string; reset?: boolean; if?: (v: Vals) => boolean }
export type Ctl =
  | (CtlBase & { k: 'range'; min: number; max: number; step?: number; v: number; fmt?: (n: number) => string })
  | (CtlBase & { k: 'pick'; opts: [value: string, text: string][]; v: string })
  | (CtlBase & { k: 'flag'; v: boolean })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | (CtlBase & { k: 'do'; run: (s: any, v: Vals) => void });
/** `d`: segundos que dura la animación del paso. */
export interface Step { t: string; x: string; d?: number }
export interface Part { id: string; name: string; info: string; if?: (v: Vals) => boolean }

/**
 * Una visualización: un modelo que avanza en el tiempo (`init` y `tick`, sin nada de dibujo) y una forma de mostrarlo,
 * en dos dimensiones (`draw`) o en tres (`scene`).
 */
export interface Viz<S = unknown> {
  /** Descripción para quien no ve la imagen. */
  alt: string;
  h?: number;
  /** Altura en pantallas angostas. */
  hm?: number;
  ctl?: Ctl[];
  steps?: Step[];
  parts?: Part[];
  init?(v: Vals): S;
  tick?(s: S, dt: number, v: Vals, e: Env): void;
  /** Mediciones que se muestran como texto. */
  out?(s: S, v: Vals, e: Env): [label: string, value: string][];
  /** Qué está pasando ahora. */
  say?(s: S, v: Vals, e: Env): string;
  pick?(id: string, s: S, v: Vals): void;
  draw?(g: Pen, s: S, v: Vals, e: Env): void;
  scene?(k: Stage, s: S, v: Vals): (s: S, v: Vals, e: Env) => void;
  /** Cámara: giro, altura (en grados) y distancia. */
  cam?: [az: number, el: number, dist: number];
  look?: [number, number, number];
}
/** Conserva el tipo del estado dentro de la definición. */
export const viz = <S>(d: Viz<S>) => d as unknown as Viz;

export type { IconName };
export const COLORS = ['acc', 'ink', 'ink-2', 'line', 'soft', 'bg', 'p1', 'p2', 'p3', 'p4', 'ok', 'bad'] as const;
/** `body` y `body-2` son las carcasas de los equipos. */
export type Tone = (typeof COLORS)[number] | 'body' | 'body-2';
export type Palette = Record<Tone, string>;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => { const x = clamp(k); return x * x * (3 - 2 * x); };
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const nf = (n: number, d = 0) => n.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: Math.abs(n) >= 10000 }).replace(/\./g, ' ').replace(',', '.');
export const ip4 = (n: number) => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
/** Posición de `i` en una cuadrícula de 16 × 16 donde todo bloque de tamaño potencia de dos es un rectángulo. */
export const morton = (i: number): [x: number, y: number] => {
  let x = 0, y = 0;
  for (let b = 0; b < 4; b++) { x |= ((i >> (2 * b)) & 1) << b; y |= ((i >> (2 * b + 1)) & 1) << b; }
  return [x, y];
};
