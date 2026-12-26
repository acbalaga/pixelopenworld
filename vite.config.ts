import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { SECURITY_HEADERS } from './src/shared/headers';
import { cloudflare } from '@cloudflare/vite-plugin';

function gitSha(): string {
  const env = process.env.WORKERS_CI_COMMIT_SHA ?? process.env.GITHUB_SHA;
  if (env) return env.slice(0, 12);
  try {
    return execSync('git rev-parse --short=12 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

/**
 * Optional hardening (tech/02, off by default): `POW_SEAL_MATERIAL` holds the seal material as
 * JSON, `{"current":2,"versions":{"1":["hex",...],"2":[...]}}` with four hex fragments per
 * version. When set, the build uses it instead of the committed modules under src/save/seal/,
 * and those modules are left out of the bundle. See docs/ops/deploy.md.
 */
function sealEnv(): string {
  const raw = process.env.POW_SEAL_MATERIAL;
  if (!raw) return '';
  JSON.parse(raw); // fail the build now, not in a player's browser
  return raw;
}

/** Every file under `public/` except the headers file, as site paths. */
function publicFiles(dir = 'public', prefix = ''): string[] {
  return readdirSync(dir).flatMap((n) => {
    const full = join(dir, n);
    const site = posix.join(prefix, n);
    if (statSync(full).isDirectory()) return publicFiles(full, site);
    return n === '_headers' ? [] : [`/${site}`];
  });
}

/**
 * Serves the baked world (M4-03) at `/world/<region>/...` in dev and emits it into the build.
 * Chunk files are not precached: the game fetches them as the avatar moves, and keeps them in
 * IndexedDB and in the service worker's world cache. Regions whose id starts `dev_` are dev tools
 * and are left out of the production build.
 */
function worldFiles(): Plugin {
  const root = 'baked/world';
  const regions = (): string[] =>
    existsSync(root) ? readdirSync(root).filter((n) => statSync(join(root, n)).isDirectory()) : [];
  return {
    name: 'pow-world-files',
    configureServer(server) {
      server.middlewares.use('/world', (req, res, next) => {
        const path = decodeURIComponent((req.url ?? '').split('?')[0] ?? '').replace(/^\/+/, '');
        const file = join(root, path);
        if (path.includes('..') || !existsSync(file) || !statSync(file).isFile()) return next();
        res.setHeader(
          'Content-Type',
          file.endsWith('.json') ? 'application/json' : 'application/octet-stream',
        );
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      if (this.environment?.name !== 'client') return;
      const walk = (dir: string, prefix: string): void => {
        for (const n of readdirSync(dir)) {
          const full = join(dir, n);
          if (statSync(full).isDirectory()) walk(full, posix.join(prefix, n));
          else
            this.emitFile({
              type: 'asset',
              fileName: posix.join('world', prefix, n),
              source: readFileSync(full),
            });
        }
      };
      for (const r of regions()) if (!r.startsWith('dev_')) walk(join(root, r), r);
    },
  };
}

/**
 * Writes `/sw.js` from `src/platform/pwa/sw.js` with the precache list filled in: the page, every
 * emitted asset, and the icons and manifest from `public/`. The cache name carries a hash of the
 * list, so any change to a hashed file makes a new version.
 */
function serviceWorker(): Plugin {
  return {
    name: 'pow-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      if (this.environment?.name !== 'client') return;
      const urls = [
        '/',
        ...Object.keys(bundle)
          .filter(
            (f) =>
              f !== 'index.html' &&
              f !== 'sw.js' &&
              !f.endsWith('.map') &&
              !f.startsWith('.') &&
              !f.startsWith('world/') &&
              f !== '_headers',
          )
          .map((f) => `/${f}`),
        ...publicFiles(),
      ].sort();
      const version = createHash('sha256').update(urls.join('\n')).digest('hex').slice(0, 12);
      const source = readFileSync('src/platform/pwa/sw.js', 'utf8')
        .replace('__VERSION__', version)
        .replace('/* __PRECACHE__ */ []', JSON.stringify(urls, null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

/**
 * Writes `dist/chunk-report.json` next to the client output (never into it): every emitted JS
 * chunk with its file name, whether it is an entry or a dynamic entry, the modules it holds (repo
 * paths and their rendered sizes) and the chunks it imports. `tools/check-packs.ts` reads it to
 * prove region packs stay out of the boot chunks (POW-M8-00); the Vite manifest lists only
 * entries, not every module of a chunk, so it cannot answer that.
 */
function chunkReport(mode: string): Plugin {
  return {
    name: 'pow-chunk-report',
    apply: 'build',
    writeBundle(options, bundle) {
      if (this.environment?.name !== 'client' || !options.dir) return;
      const root = process.cwd();
      const rel = (id: string): string =>
        posix
          .normalize(id.replace(/\\/g, '/').replace(/^\0/, ''))
          .replace(`${root.replace(/\\/g, '/')}/`, '');
      const chunks = Object.values(bundle)
        .filter((c) => c.type === 'chunk')
        .map((c) => ({
          file: c.fileName,
          name: c.name,
          isEntry: c.isEntry,
          isDynamicEntry: c.isDynamicEntry,
          facade: c.facadeModuleId ? rel(c.facadeModuleId) : null,
          imports: c.imports,
          dynamicImports: c.dynamicImports,
          modules: Object.fromEntries(
            Object.entries(c.modules).map(([id, m]) => [rel(id), m.renderedLength]),
          ),
        }))
        .sort((a, b) => a.file.localeCompare(b.file));
      writeFileSync(
        join(options.dir, '..', 'chunk-report.json'),
        `${JSON.stringify({ mode, chunks }, null, 1)}\n`,
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [cloudflare(), worldFiles(), serviceWorker(), chunkReport(mode)],
  define: {
    __SEAL_ENV__: JSON.stringify(sealEnv()),
    // The slice pack (the developer and test map) ships in dev and in `--mode e2e` builds, never
    // in a production build (POW-M8-00; tools/check-packs.ts fails a production build that has it).
    __SLICE_PACK__: JSON.stringify(mode !== 'production'),
    __APP_VERSION__: JSON.stringify(gitSha()),
    // UTC, to the minute, so a refreshed page can be told apart from a stale one.
    __BUILD_TIME__: JSON.stringify(new Date().toISOString().slice(5, 16).replace('T', ' ')),
  },
  // The dev server sends the production policy so a violation shows up while developing. Vite
  // injects style tags and talks to its own websocket, so those two directives are relaxed here
  // and only here.
  server: {
    headers: {
      ...SECURITY_HEADERS,
      'Content-Security-Policy': (SECURITY_HEADERS['Content-Security-Policy'] as string)
        .replace("style-src 'self'", "style-src 'self' 'unsafe-inline'")
        .replace("connect-src 'self'", "connect-src 'self' ws://127.0.0.1:* ws://localhost:*"),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        // Each region's content pack is a chunk of its own, named for its region, so the budget
        // check and the pack check can find it (POW-M8-00).
        chunkFileNames: (chunk: { facadeModuleId?: string | null }): string => {
          const m = /content\/regions\/([a-z0-9_]+)\/pack\.ts$/.exec(chunk.facadeModuleId ?? '');
          return m ? `assets/region-${m[1]}-[hash].js` : 'assets/[name]-[hash].js';
        },
        // The sim, and what it reads, is one chunk. Left alone, each region that brings code of its own
        // (`platform/under`) would cut it in two along what it shares, and two halves are bigger than
        // the whole once compressed. Code that comes with a region stays out of it (POW-M9-09).
        codeSplitting: {
          groups: [
            {
              name: 'core',
              test: /src[\\/]sim[\\/](?!under[\\/](?!hook))/,
            },
          ],
        },
      },
    },
  },
}));
