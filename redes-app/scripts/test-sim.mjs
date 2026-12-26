// Pruebas del simulador de redes. Compila con esbuild (ya incluido con Angular) y ejecuta con Node, sin dependencias nuevas.
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const out = mkdtempSync(join(tmpdir(), 'sim-'));
await build({ entryPoints: ['tests/engine.test.ts', 'tests/labs.test.ts'], bundle: true, format: 'esm', platform: 'node', outdir: out, outExtension: { '.js': '.mjs' }, logLevel: 'error' });
const r = spawnSync(process.execPath, ['--test', '--test-reporter=' + (process.argv[2] ?? 'dot'), join(out, 'engine.test.mjs'), join(out, 'labs.test.mjs')], { stdio: 'inherit' });
rmSync(out, { recursive: true, force: true });
process.exit(r.status ?? 1);
