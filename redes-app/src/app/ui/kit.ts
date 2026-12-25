import { RouterLink } from '@angular/router';
import { Anatomy } from './anatomy';
import { Bars } from './bars';
import { Code, Figure, Note, Term } from './bits';
import { LessonFrame } from './lesson';
import { NetMap } from './net-map';
import { Sequence } from './sequence';
import { Timeline } from './timeline';

/** Todo lo que una página puede usar en su plantilla. */
export const KIT = [RouterLink, Code, Figure, Note, Term, LessonFrame, NetMap, Sequence, Anatomy, Timeline, Bars] as const;
export type { NetLink, NetNode, NetStep, NetZone } from './net-map';
export type { Actor, Msg } from './sequence';
export type { Part } from './anatomy';
export type { Era } from './timeline';
export type { Bar } from './bars';
