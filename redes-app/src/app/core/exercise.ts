import type { NetLink, NetNode, NetZone } from '../ui/net-map';

/** Lo que puede acompañar a cualquier ejercicio. En los textos, lo que va entre `acentos graves` se muestra como código. */
interface Base {
  /** Enunciado. */
  q: string;
  /** Explicación: por qué la respuesta es la correcta. */
  why: string;
  hint?: string;
  /** Salida de un comando, captura o configuración para analizar. */
  code?: string;
  codeTitle?: string;
  /** Topología para analizar. */
  net?: { nodes: NetNode[]; links: NetLink[]; zones?: NetZone[]; height?: number; mobileHeight?: number };
}
/** Opción incorrecta y, si hace falta, por qué no sirve. */
export type Wrong = [text: string, reason?: string];
/** Una sola opción correcta. El orden en pantalla es aleatorio. */
export interface Choice extends Base { k: 'opcion'; ok: string; no: Wrong[] }
/** Varias opciones correctas. */
export interface Many extends Base { k: 'varias'; ok: string[]; no: Wrong[] }
/** Verdadero o falso, con justificación. `ok` es la razón correcta y `no`, las que no justifican. */
export interface Truth extends Base { k: 'vf'; a: boolean; ok: string; no: string[] }
/** Relacionar cada elemento de la izquierda con uno de la derecha. */
export interface Match extends Base { k: 'relacionar'; pairs: [string, string][] }
/** Ordenar pasos. Se escriben en el orden correcto. */
export interface Order extends Base { k: 'ordenar'; steps: string[] }
/** Escribir uno o más datos. `a` son las formas aceptadas; la primera es la que se muestra como solución. */
export interface Fill extends Base { k: 'completar'; fields: { l: string; a: string[] }[] }
/** Respuesta abierta: se compara con un modelo y una lista de control. */
export interface Open extends Base { k: 'abierta'; list: string[] }
export type Item = Choice | Many | Truth | Match | Order | Fill | Open;

export type Level = 'basico' | 'intermedio' | 'avanzado';
export const LEVELS: { id: Level; name: string; text: string }[] = [
  { id: 'basico', name: 'Nivel básico', text: 'Reconocer los conceptos y usar el vocabulario con precisión.' },
  { id: 'intermedio', name: 'Nivel intermedio', text: 'Aplicar lo aprendido: calcular, leer resultados y comparar opciones.' },
  { id: 'avanzado', name: 'Nivel avanzado', text: 'Resolver casos con varias causas posibles, como los de una red real.' },
];
export interface ExerciseSet extends Record<Level, Item[]> {
  intro: string;
  /** Datos para tener a mano: [dato, valor]. */
  claves: [string, string][];
  /** Confusiones frecuentes: [lo que se suele creer, lo que ocurre]. */
  errores: [string, string][];
}

export const KIND: Record<Item['k'], string> = {
  opcion: 'Opción múltiple', varias: 'Varias respuestas', vf: 'Verdadero o falso', relacionar: 'Relacionar', ordenar: 'Ordenar', completar: 'Completar', abierta: 'Respuesta abierta',
};

/** Iguala diferencias que no importan: mayúsculas, espacios y coma decimal. */
export const tidy = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/(\d),(\d)/g, '$1.$2').replace(/[.;]$/, '');
export const accepts = (a: string[], text: string) => a.some(x => tidy(x) === tidy(text));

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Clave en el almacenamiento del navegador con los ejercicios resueltos de un módulo. */
export const doneKey = (n: number) => `redes.ejercicios.${n}`;
export const itemId = (level: Level, i: number) => `${level}-${i}`;
