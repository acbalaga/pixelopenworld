import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page } from '@playwright/test';
import { PNG } from 'pngjs';

/** Screenshots land here, outside Playwright's outputDir (which it empties each run). */
export const SHOT_DIR = join(process.cwd(), 'e2e-screenshots');

/** Everything that must stay empty for a clean run. */
export interface Problems {
  console: string[];
  pageErrors: string[];
  csp: string[];
  failedRequests: string[];
}

/** Starts collecting console errors and warnings, uncaught errors, CSP violations, bad responses. */
export async function watchProblems(page: Page): Promise<Problems> {
  const p: Problems = { console: [], pageErrors: [], csp: [], failedRequests: [] };
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') p.console.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => p.pageErrors.push(String(e)));
  page.on('requestfailed', (r) => p.failedRequests.push(`${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => {
    if (r.status() >= 400) p.failedRequests.push(`${r.status()} ${r.url()}`);
  });
  // Runs inside the page before any script. Test-side only, not part of the app.
  await page.exposeFunction('__reportCsp', (msg: string) => p.csp.push(msg));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      void (window as unknown as { __reportCsp: (m: string) => void }).__reportCsp(
        `${e.violatedDirective} ${e.blockedURI}`,
      );
    });
  });
  return p;
}

/**
 * Sets the page to a weekday evening on the device clock, when the Travelers' crowd is at its
 * peak, and makes `/api/time` agree. The game takes the server's time over the device's, so a
 * faked device clock alone leaves the crowd on the real hour of the run: the square thins out at
 * night, UTC, and specs that need a crowd fail depending on when CI happens to run.
 *
 * The evening is one fixed Wednesday. Who logs in is dice on the date, and about one Wednesday in
 * five has a thinner square, so "the next Wednesday" made these specs pass one week and fail the
 * next with nothing changed.
 */
export async function pinEvening(page: Page): Promise<void> {
  const evening = new Date(2026, 11, 30, 21, 10, 0, 0);
  const shift = evening.getTime() - Date.now();
  await page.route('**/api/time', (route) =>
    route.fulfill({
      json: { now: Date.now() + shift },
      headers: { 'cache-control': 'no-store' },
    }),
  );
  await page.clock.install({ time: evening });
}

/** Saves a full-page screenshot as `e2e-screenshots/<name>.png` and returns the PNG bytes. */
/** Turns to a page inside the open Menu tab, by its icon tab (POW-M8-31). */
export async function menuPage(page: Page, name: string): Promise<void> {
  const tab = page.locator(`.pow-menu [data-key="page-${name}"]`);
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
}

export async function shot(page: Page, name: string): Promise<Buffer> {
  mkdirSync(SHOT_DIR, { recursive: true });
  return page.screenshot({ path: join(SHOT_DIR, `${name}.png`) });
}

/**
 * Fraction of pixels that differ between two same-size PNGs. A pixel counts once any channel is
 * more than `tolerance` apart. The hour's tint steps by 1/255 every few seconds and touches up to
 * 60% of the screen, so a check for movement needs a tolerance above that.
 */
export function diffFraction(a: Buffer, b: Buffer, tolerance = 0): number {
  const pa = PNG.sync.read(a);
  const pb = PNG.sync.read(b);
  if (pa.width !== pb.width || pa.height !== pb.height) return 1;
  let diff = 0;
  for (let i = 0; i < pa.data.length; i += 4) {
    const apart = (c: number): number =>
      Math.abs((pa.data[i + c] as number) - (pb.data[i + c] as number));
    if (Math.max(apart(0), apart(1), apart(2)) > tolerance) diff++;
  }
  return diff / (pa.data.length / 4);
}

/** What sticks out of a sheet sideways or is cut off in its own box. Empty when it all fits. */
export const cutOff = (page: Page, sel: string): Promise<string[]> =>
  page.locator(sel).evaluate((sheet) => {
    const out: string[] = [];
    const sr = sheet.getBoundingClientRect();
    for (const n of sheet.querySelectorAll<HTMLElement>('*')) {
      const r = n.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || n.classList.contains('pow-sr')) continue;
      if (r.right > sr.right + 1 || r.left < sr.left - 1)
        out.push(`${n.tagName}.${n.className} sticks out sideways`);
      if (
        n.children.length === 0 &&
        n.scrollWidth > n.clientWidth + 1 &&
        getComputedStyle(n).display !== 'inline' &&
        getComputedStyle(n).textOverflow !== 'ellipsis'
      )
        out.push(`${n.tagName}.${n.className} "${n.textContent}" is wider than its box`);
    }
    return out;
  });
