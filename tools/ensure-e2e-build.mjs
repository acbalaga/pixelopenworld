// Playwright's `smoke` project serves dist/ with `vite preview`, and its specs open the slice
// (`?region=slice`), which only an e2e build carries (POW-M8-00). This builds one, unless dist/
// already holds an e2e build (`npm run e2e` has just made it), so a production build left by
// `npm run verify` is never served to the specs. Set E2E_REBUILD=1 to build regardless.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const report = join(root, 'dist', 'chunk-report.json');
const mode = existsSync(report) ? JSON.parse(readFileSync(report, 'utf8')).mode : null;
if (mode !== 'e2e' || process.env.E2E_REBUILD === '1') {
  console.log(`ensure-e2e-build: dist holds ${mode ?? 'no'} build, building --mode e2e`);
  execSync('npm run build:e2e', { cwd: root, stdio: 'inherit' });
}
