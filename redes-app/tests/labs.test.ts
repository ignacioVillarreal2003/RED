import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allLabs } from '../src/app/sim/labs';
import { build, perform, verify } from '../src/app/sim/labs/kit';
import { explain } from '../src/app/sim/labs/say';
import { EXAMPLES } from '../src/app/sim/labs/examples';
import { Net } from '../src/app/sim/engine/net';
import { LESSONS, MODULES } from '../src/app/data/curriculum';
import { TERMS } from '../src/app/data/terms';

const labs = await allLabs();
test('hay un nivel básico, uno intermedio y uno avanzado por módulo', () => {
  assert.deepEqual(labs.map(l => l.id), MODULES.flatMap(m => ['basico', 'intermedio', 'avanzado'].map(n => `${m.n}-${n}`)));
});
for (const p of labs) test(`${p.id}: ${p.title}`, () => {
  assert.equal(p.id, `${p.mod}-${p.level.normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`);
  for (const r of p.read) { const l = LESSONS.find(x => x.slug === r); assert.ok(l, 'lección ' + r); }
  assert.ok(p.read.some(r => LESSONS.find(x => x.slug === r)!.module.n === p.mod), 'ninguna lección del módulo');
  assert.ok(p.tasks.length >= 3 && p.tasks.every(t => t.hints.length) && p.errors.length >= 2 && p.skills.length);
  const net = Net.from(build(p.topo)); net.run(200);
  const before = verify(net, p); assert.ok(before.some(r => !r.ok), 'se cumple sin hacer nada');
  assert.ok(before.filter(r => !r.ok).every(r => r.why), 'falla sin explicación');
  if (process.env['SIM_VER']) console.log(p.id, before.map((r, i) => `${i + 1}:${r.ok ? 'YA' : r.why}`).join(' | '));
  for (const a of p.sol) assert.deepEqual(perform(net, a), [], JSON.stringify(a));
  net.run(net.t + 1000);
  const after = verify(Net.from(net.save()), { ...p, tasks: p.tasks.map(t => ({ ...t, check: c => { c.net.facts = net.facts; return t.check(c); } })) });
  assert.deepEqual(after.map((r, i) => `${i + 1} ${r.why}`).filter((_, i) => !after[i].ok), []);
  assert.ok(explain(p.sol, n => net.has(n) ? net.dev(n).kind : undefined).every(s => s.text?.length || s.code));
});
test('los ejemplos arrancan', () => { for (const e of EXAMPLES) { const n = Net.from(build(e.topo)); n.run(20000); assert.ok(!n.storm); assert.ok(n.links.every(l => !n.fault(l)), e.name); } });
test('cada término del glosario es único y enlaza una lección que existe', () => {
  assert.equal(new Set(TERMS.map(t => t.term.toLowerCase())).size, TERMS.length);
  assert.deepEqual(TERMS.filter(t => !LESSONS.some(l => l.slug === t.page.slug)).map(t => t.term), []);
});
test('los nombres de las páginas no se repiten', () => { assert.equal(new Set(LESSONS.map(l => l.slug)).size, LESSONS.length); });
