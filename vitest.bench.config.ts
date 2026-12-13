import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Region packs are registered the way boot registers them (POW-M8-00).
  test: { include: ['tests/bench/**/*.perf.ts'], setupFiles: ['tests/support/setup.ts'] },
});
